import * as THREE from "three";

import type { Bead, Specimen, Tube } from "@/lib/specimen/grow";
import { emberGeometry, plasmaGeometry } from "./discharge";
import { buildBeads, buildPaths, buildTubeBatch, type PathSample, type PickRange } from "./geometry";
import { sculptureMaterials, studioUniforms } from "./shaders";

export type Pick = { kind: "tube"; tube: Tube } | { kind: "bead"; bead: Bead };
export type Descent = { depth: number; engagement: number; thread: string | null };
export interface StageEvents {
  ready(): void;
  fallback(): void;
  hover(hit: Pick | null, clientX: number, clientY: number): void;
  inspect(hit: Pick | null): void;
  orbit(manual: boolean, spinning: boolean): void;
}

const HOME_YAW = -0.60;
const HOME_PITCH = 0.045;
const { clamp, lerp } = THREE.MathUtils;
const angleDelta = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

export class FulguriteEngine {
  readonly canvas = document.createElement("canvas");
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(31, 1, 0.05, 150);
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointer = new THREE.Vector2();
  private readonly threads = new Map<string, number>();
  private readonly headings = new Map<string, number>();
  private readonly uniforms: ReturnType<typeof studioUniforms>;
  private readonly materials: ReturnType<typeof sculptureMaterials>;
  private readonly batches: { mesh: THREE.Mesh; ranges: PickRange[] }[] = [];
  private readonly outcomes: number[] = [];
  private beadProxy!: THREE.Mesh;
  private beads!: THREE.InstancedMesh;
  private bolt!: THREE.Mesh;
  private trunk!: PathSample[];
  private readonly center = new THREE.Vector3();
  private readonly corners: THREE.Vector3[] = [];
  private readonly target = new THREE.Vector3();
  private readonly out = new THREE.Vector3();
  private readonly right = new THREE.Vector3();
  private readonly up = new THREE.Vector3();
  private coveredPlate?: HTMLImageElement;
  private readonly listeners = new AbortController();
  private resizeObserver?: ResizeObserver;
  private intersection?: IntersectionObserver;
  private readonly reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  private width = 0;
  private height = 0;
  private frameFraction = 1;
  private raf = 0;
  private lastTime: number | null = null;
  private visible = false;
  private disposed = false;
  private ready = false;
  private autoSpin = true;
  private manual = false;
  private pinned = false;
  private hovering = false;
  private selected = 0;
  private yaw = HOME_YAW;
  private pitch = HOME_PITCH;
  private userYaw = 0;
  private userPitch = HOME_PITCH;
  private drift = 0;
  private parallax = new THREE.Vector2();
  private descent: Descent | null = null;
  private engagement = 0;
  private depth = 0;
  private pendingHover: { x: number; y: number } | null = null;
  private gesture: { id: number; x: number; y: number; yaw: number; pitch: number; drag: boolean } | null = null;

  constructor(private host: HTMLElement, private specimen: Specimen, private events: StageEvents) {
    this.canvas.dataset.layer = "fulgurite-3d";
    this.canvas.className = "fg-sculpt__canvas";
    this.canvas.tabIndex = 0;
    this.canvas.setAttribute("role", "group");
    this.canvas.setAttribute("aria-label", "Glass sculpture. Drag or use the arrow keys to turn it. Select a fork or a bright outcome bead to inspect it.");
    for (const { thread } of [...specimen.tubes, ...specimen.beads]) {
      if (thread && !this.threads.has(thread)) this.threads.set(thread, this.threads.size + 1);
    }
    this.uniforms = studioUniforms(this.threads.size + 1, specimen.height);
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    this.materials = sculptureMaterials(this.uniforms);
    try {
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;
      this.renderer.debug.onShaderError = (gl, program, vertex, fragment) => {
        throw new Error([gl.getProgramInfoLog(program), gl.getShaderInfoLog(vertex), gl.getShaderInfoLog(fragment)].join("\n"));
      };
      this.assemble();
      host.appendChild(this.canvas);
      // The original plate frame also supplies a sized canvas slot during a staggered stylesheet rollout.
      const plate = host.querySelector<HTMLImageElement>(".fg-sculpt__cam [data-layer='plate']");
      if (plate?.parentElement && getComputedStyle(this.canvas).position === "static") {
        plate.parentElement.appendChild(this.canvas);
        this.coveredPlate = plate;
      }
      this.listen();
      this.resize();
    } catch (error) {
      this.dispose();
      throw error;
    }
  }

  private assemble() {
    const paths = buildPaths(this.specimen);
    this.trunk = paths.find(p => p.tube.kind === "trunk")!.samples;
    const directions = new Map<string, THREE.Vector2>();
    for (const { tube, samples } of paths) {
      if (!tube.thread) continue;
      const tip = samples[samples.length - 1].center, base = samples[0].center;
      const sum = directions.get(tube.thread) ?? new THREE.Vector2();
      sum.x += tip.x - base.x;
      sum.y += tip.z - base.z;
      directions.set(tube.thread, sum);
    }
    for (const [id, d] of directions) {
      // A three-quarter view of this sector leaves the forks clear of the trunk.
      const side = Math.atan2(d.x, d.y) + Math.PI * 0.36;
      this.headings.set(id, clamp(angleDelta(HOME_YAW, side) * 0.48, -0.85, 0.85));
    }

    const bounds = new THREE.Box3();
    for (const frosted of [false, true]) {
      const group = paths.filter(p => p.tube.frosted === frosted);
      if (!group.length) continue;
      const { geometry, ranges } = buildTubeBatch(group, this.threads);
      const mesh = new THREE.Mesh(geometry, frosted ? this.materials.frost : this.materials.glass);
      this.scene.add(mesh);
      this.batches.push({ mesh, ranges });
      bounds.union(geometry.boundingBox!);
    }
    this.beads = buildBeads(this.specimen.beads, this.threads, this.materials.beads);
    this.scene.add(this.beads);
    if (this.beads.count) bounds.union(this.beads.boundingBox!);
    this.specimen.beads.forEach((b, i) => { if (b.kind === "outcome") this.outcomes.push(i); });
    this.beadProxy = new THREE.Mesh(this.beads.geometry, this.materials.beads);
    bounds.getCenter(this.center);
    // A single tall box has empty upper corners. Fit the support points of thin slices of the actual glass.
    const slices = Array.from({ length: 20 }, () => new THREE.Box3());
    const height = bounds.max.y - bounds.min.y;
    const slice = (y: number) => slices[clamp(Math.floor((y - bounds.min.y) / height * slices.length), 0, slices.length - 1)];
    const p = new THREE.Vector3();
    for (const { mesh } of this.batches) {
      const positions = mesh.geometry.getAttribute("position");
      for (let i = 0; i < positions.count; i++) {
        p.fromBufferAttribute(positions, i);
        slice(p.y).expandByPoint(p);
      }
    }
    for (const b of this.specimen.beads) {
      const radius = b.r * 1.45;
      const box = slice(b.p[1]);
      box.expandByPoint(p.fromArray(b.p).addScalar(-radius));
      box.expandByPoint(p.fromArray(b.p).addScalar(radius));
    }
    for (const box of slices) {
      if (box.isEmpty()) continue;
      for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) {
        for (const z of [box.min.z, box.max.z]) this.corners.push(new THREE.Vector3(x, y, z).sub(this.center));
      }
    }

    this.bolt = new THREE.Mesh(plasmaGeometry(paths), this.materials.bolt);
    this.bolt.visible = false;
    this.bolt.frustumCulled = false;
    this.bolt.renderOrder = 1;
    this.scene.add(this.bolt);
    const sparks = new THREE.Points(emberGeometry(paths), this.materials.embers);
    sparks.frustumCulled = false;
    sparks.renderOrder = 2;
    this.scene.add(sparks);
    const screen = new THREE.BufferGeometry();
    screen.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    const halo = new THREE.Mesh(screen, this.materials.halo);
    halo.frustumCulled = false;
    halo.renderOrder = -1;
    this.scene.add(halo);
  }

  private listen() {
    const signal = this.listeners.signal;
    this.canvas.addEventListener("webglcontextlost", this.fail, { signal });
    this.host.addEventListener("pointerdown", this.down, { signal });
    this.host.addEventListener("pointermove", this.move, { signal });
    this.host.addEventListener("pointerup", this.release, { signal });
    this.host.addEventListener("pointercancel", this.cancelGesture, { signal });
    this.host.addEventListener("lostpointercapture", e => {
      // Touch starts with implicit capture on the canvas. Its handoff to the host also bubbles a loss event.
      if (e.target === this.host && e.pointerId === this.gesture?.id) this.cancelGesture();
    }, { signal });
    this.host.addEventListener("pointerleave", this.leave, { signal });
    this.canvas.addEventListener("keydown", this.key, { signal });
    document.addEventListener("visibilitychange", this.schedule, { signal });
    this.reduce.addEventListener("change", this.schedule, { signal });
    window.addEventListener("resize", this.resize, { signal });
    window.addEventListener("scroll", () => {
      if (this.hovering || this.pendingHover) this.clearHover();
    }, { signal, passive: true });
    if (typeof ResizeObserver !== "undefined") {
      this.resizeObserver = new ResizeObserver(this.resize);
      this.resizeObserver.observe(this.host);
      this.resizeObserver.observe(this.canvas);
    }
    if (typeof IntersectionObserver !== "undefined") {
      this.intersection = new IntersectionObserver(entries => {
        this.visible = entries[entries.length - 1].isIntersecting;
        this.schedule();
      });
      this.intersection.observe(this.host);
    } else {
      this.visible = true;
    }
  }

  private resize = () => {
    if (this.disposed) return;
    const rect = this.canvas.getBoundingClientRect();
    // The plate's insets keep the glass below the page header and above the controls.
    const plate = this.host.querySelector(".fg-sculpt__cam")?.getBoundingClientRect() ?? rect;
    const w = Math.round(rect.width), h = Math.round(rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (w && h) {
      if (this.width !== w || this.height !== h || this.uniforms.uDpr.value !== dpr) {
        this.renderer.setDrawingBufferSize(w, h, dpr);
      }
      const top = clamp(plate.top - rect.top, 0, h * 0.27);
      const bottom = clamp(rect.bottom - plate.bottom, 0, h * 0.27);
      this.frameFraction = (h - top - bottom) / h;
      this.camera.setViewOffset(w, h, 0, (bottom - top) / 2, w, h);
      this.uniforms.uPixels.value = h * dpr;
      this.uniforms.uDpr.value = dpr;
    }
    this.width = w;
    this.height = h;
    this.schedule();
  };

  setHighlight(thread: string | null) { this.selected = this.threads.get(thread ?? "") ?? 0; }
  setDescent(view: Descent | null) { this.descent = view; }
  setPinned(value: boolean) { this.pinned = value; }

  setAutoSpin(value: boolean) {
    this.autoSpin = value;
    this.events.orbit(this.manual, this.autoSpin);
  }

  resetOrbit() {
    this.userYaw = 0;
    this.drift = 0;
    this.userPitch = HOME_PITCH;
    this.manual = false;
    this.events.orbit(false, this.autoSpin);
  }

  strike() {
    if (!this.disposed && !this.reduce.matches) this.uniforms.uStrikeAge.value = 0;
  }

  private schedule = () => {
    if (this.disposed) return;
    if (this.reduce.matches) { this.fail(); return; }
    if (document.hidden || !this.visible || !this.width || !this.height) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
      this.lastTime = null;
      return;
    }
    if (!this.raf) this.raf = requestAnimationFrame(this.frame);
  };

  private frame = (now: number) => {
    this.raf = 0;
    if (this.disposed || document.hidden || !this.visible || this.reduce.matches) { this.schedule(); return; }
    try {
      const dt = this.lastTime === null ? 0 : Math.max(0, (now - this.lastTime) / 1000);
      this.lastTime = now;
      this.uniforms.uTime.value += dt;
      this.uniforms.uStrikeAge.value = Math.min(10, this.uniforms.uStrikeAge.value + dt);
      this.bolt.visible = this.uniforms.uStrikeAge.value < 4.05;
      const mix = 1 - Math.exp(-dt * 8.5);
      const weights = this.uniforms.uWeights.value;
      this.uniforms.uFocus.value = lerp(this.uniforms.uFocus.value, Number(this.selected > 0), mix);
      for (let i = 1; i < weights.length; i++) weights[i] = lerp(weights[i], Number(this.selected === i), mix);
      this.placeCamera(dt);
      this.renderer.render(this.scene, this.camera);
      if (this.renderer.getContext().isContextLost()) { this.fail(); return; }
      if (!this.ready) {
        this.ready = true;
        if (this.coveredPlate) this.coveredPlate.hidden = true;
        this.events.ready();
      }
      if (this.pendingHover) {
        const { x, y } = this.pendingHover;
        this.pendingHover = null;
        const hit = this.pick(x, y);
        this.hovering = !!hit;
        this.events.hover(hit, x, y);
      }
      this.schedule();
    } catch (error) {
      console.warn("The sculpture returned to its still plate.", error);
      this.fail();
    }
  };

  private placeCamera(dt: number) {
    const view = this.descent, mix = this.ready ? 1 - Math.exp(-dt * 7.5) : 1;
    this.engagement = lerp(this.engagement, view?.engagement ?? 0, mix);
    if (view) this.depth = lerp(this.depth, view.depth, mix);
    const k = this.engagement;
    if (this.autoSpin && !this.pinned && !this.hovering && !this.gesture) this.drift += dt * 0.065 * (1 - k);
    const sector = this.headings.get(view?.thread ?? "") ?? 0;
    const steer = angleDelta(this.drift, sector) * k;
    const yaw = HOME_YAW + this.drift + steer + this.userYaw + this.parallax.x * 0.040 * (1 - k);
    this.yaw += angleDelta(this.yaw, yaw) * mix;
    this.pitch = lerp(this.pitch, this.userPitch + this.parallax.y * 0.024 * (1 - k), mix);
    const sin = Math.sin(this.yaw), cos = Math.cos(this.yaw);
    this.out.set(sin * Math.cos(this.pitch), Math.sin(this.pitch), cos * Math.cos(this.pitch));
    this.right.set(cos, 0, -sin);
    this.up.crossVectors(this.out, this.right);
    const tanY = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    const tanX = tanY * this.camera.aspect, usableY = tanY * this.frameFraction;
    let whole = 0;
    for (const p of this.corners) {
      const extent = Math.max(Math.abs(p.dot(this.right)) / tanX, Math.abs(p.dot(this.up)) / usableY);
      whole = Math.max(whole, p.dot(this.out) + extent * 1.06);
    }
    const y = -this.specimen.height * this.depth;
    const i = this.trunk.findIndex(s => s.center.y <= y);
    const b = this.trunk[i < 0 ? this.trunk.length - 1 : i].center;
    const a = this.trunk[i > 0 ? i - 1 : 0].center;
    const f = a.y === b.y ? 0 : clamp((y - a.y) / (b.y - a.y), 0, 1);
    this.target.lerpVectors(a, b, f);
    this.target.y = y;
    this.target.lerp(this.center, 1 - k);
    const dolly = Math.min(whole, Math.max(this.specimen.height * 0.178 / usableY, 1.28 / tanX));
    this.camera.position.copy(this.target).addScaledVector(this.out, lerp(whole, dolly, k));
    this.camera.lookAt(this.target);
  }

  /** Broad-phase by fork, then intersect the actual triangles. Only outcome instances are inspectable beads. */
  pick(clientX: number, clientY: number): Pick | null {
    if (!this.ready || this.disposed) return null;
    const r = this.canvas.getBoundingClientRect();
    if (!r.width || !r.height || clientX < r.left || clientX > r.right || clientY < r.top || clientY > r.bottom) return null;
    this.pointer.set(2 * (clientX - r.left) / r.width - 1, 1 - 2 * (clientY - r.top) / r.height);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits: THREE.Intersection[] = [];
    for (const { mesh, ranges } of this.batches) {
      const geometry = mesh.geometry;
      try {
        for (const range of ranges) {
          if (!this.raycaster.ray.intersectsBox(range.bounds)) continue;
          geometry.setDrawRange(range.start, range.count);
          mesh.raycast(this.raycaster, hits);
        }
      } finally {
        geometry.setDrawRange(0, Infinity);
      }
    }
    for (const id of this.outcomes) {
      this.beads.getMatrixAt(id, this.beadProxy.matrixWorld);
      const start = hits.length;
      this.beadProxy.raycast(this.raycaster, hits);
      for (let j = start; j < hits.length; j++) hits[j].instanceId = id;
    }
    const nearest = hits.reduce<THREE.Intersection | undefined>((a, b) => !a || b.distance < a.distance ? b : a, undefined);
    if (nearest?.instanceId !== undefined) return { kind: "bead", bead: this.specimen.beads[nearest.instanceId] };
    if (!nearest?.face) return null;
    const id = (nearest.object as THREE.Mesh).geometry.getAttribute("aTube").getX(nearest.face.a);
    return { kind: "tube", tube: this.specimen.tubes[id] };
  }

  private startOrbit() {
    if (this.manual && !this.autoSpin) return;
    this.manual = true;
    this.setAutoSpin(false);
  }

  private down = (e: PointerEvent) => {
    if (!e.isPrimary) { this.cancelGesture(); return; }
    if (!this.ready || e.button !== 0) return;
    this.gesture = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: this.userYaw, pitch: this.userPitch, drag: false };
  };

  private move = (e: PointerEvent) => {
    const g = this.gesture;
    if (g && g.id === e.pointerId) {
      const dx = e.clientX - g.x, dy = e.clientY - g.y;
      if (!g.drag) {
        if (Math.hypot(dx, dy) < 6) return;
        if (e.pointerType === "touch" && Math.abs(dy) >= Math.abs(dx)) { this.cancelGesture(); return; }
        g.drag = true;
        this.host.setPointerCapture(e.pointerId);
        this.clearHover();
        this.startOrbit();
      }
      this.userYaw = g.yaw - dx * Math.PI * 2 / Math.max(this.width, 280);
      if (e.pointerType !== "touch") this.userPitch = clamp(g.pitch + dy * 2.3 / this.height, -0.82, 0.82);
      return;
    }
    if (e.pointerType !== "mouse") return;
    this.pendingHover = { x: e.clientX, y: e.clientY };
    const r = this.canvas.getBoundingClientRect();
    if (r.width && r.height) this.parallax.set(clamp((e.clientX - r.left) / r.width - 0.5, -1, 1), 0.5 - (e.clientY - r.top) / r.height);
  };

  private release = (e: PointerEvent) => {
    const g = this.gesture;
    if (!g || e.pointerId !== g.id) return;
    this.cancelGesture();
    if (g.drag || Math.hypot(e.clientX - g.x, e.clientY - g.y) >= 6) return;
    let hit = this.pick(e.clientX, e.clientY);
    if (!hit && e.pointerType === "touch") {
      for (const [dx, dy] of [[-4, 0], [4, 0], [0, -4], [0, 4]]) {
        hit = this.pick(e.clientX + dx, e.clientY + dy);
        if (hit) break;
      }
    }
    this.clearHover();
    this.events.inspect(hit);
  };

  private clearHover() {
    this.pendingHover = null;
    this.hovering = false;
    this.events.hover(null, 0, 0);
  }

  private leave = () => {
    this.parallax.set(0, 0);
    this.clearHover();
    if (!this.gesture?.drag) this.cancelGesture();
  };

  private cancelGesture = () => {
    const id = this.gesture?.id;
    this.gesture = null;
    if (id !== undefined && this.host.hasPointerCapture(id)) this.host.releasePointerCapture(id);
  };

  private key = (e: KeyboardEvent) => {
    if (e.key === "Enter") {
      const r = this.canvas.getBoundingClientRect();
      this.events.inspect(this.pick(r.left + r.width / 2, r.top + r.height / 2));
      return;
    }
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
    e.preventDefault();
    this.startOrbit();
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") this.userYaw += e.key === "ArrowLeft" ? -0.16 : 0.16;
    else this.userPitch = clamp(this.userPitch + (e.key === "ArrowUp" ? 0.12 : -0.12), -0.82, 0.82);
  };

  private fail = () => {
    if (this.disposed) return;
    this.dispose();
    this.events.fallback();
  };

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.cancelGesture();
    this.listeners.abort();
    this.resizeObserver?.disconnect();
    this.intersection?.disconnect();
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.scene.traverse(object => {
      if (object instanceof THREE.Mesh || object instanceof THREE.Points) object.geometry.dispose();
      if (object instanceof THREE.InstancedMesh) object.dispose();
    });
    this.scene.clear();
    for (const material of Object.values(this.materials)) material.dispose();
    const lost = this.renderer.getContext().isContextLost();
    this.renderer.dispose();
    if (!lost) this.renderer.forceContextLoss();
    if (this.coveredPlate) this.coveredPlate.hidden = false;
    this.canvas.remove();
  }
}
