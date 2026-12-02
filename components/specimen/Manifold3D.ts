import {
  AdditiveBlending, BufferGeometry, Color, DynamicDrawUsage, Float32BufferAttribute,
  InterleavedBuffer, InterleavedBufferAttribute, Line, LineBasicMaterial, LineSegments,
  PerspectiveCamera, Points, Scene, ShaderMaterial, WebGLRenderer,
} from "three";

import { cliffordParamsFromHuman, deJongParamsFromAI } from "@/lib/attractorMapping";
import type { ManifoldState } from "@/lib/types";

const TAU = 2 * Math.PI;
// Two is a primitive root modulo this prime. Doubling visits every nonzero phase
// exactly once, with no floating-point drift or short cycles at quiet settings.
const PRIME = 49_157;
const COUNT = PRIME - 1;
const FILAMENT_COUNT = 192;
const STRIDE = 5; // position, inverse speed, turn
// Fits inside the camera's 17-degree half-angle at every orientation.
const MAX_RADIUS = 1.78;
const HOME_YAW = -0.48;
const HOME_PITCH = 0.41;
const MORPH_SECONDS = 0.58;

/** A Clifford / De Jong return map in a rotating cross section.
 *  The expanding angle supplies the stretch. The two maps fold the transverse
 *  coordinates back together. Each sample keeps its phase address across edits.
 */
class Orbit {
  readonly samples = new Float32Array((COUNT + FILAMENT_COUNT) * STRIDE);
  private readonly phase = new Float32Array(PRIME * 2);
  private human: ReturnType<typeof cliffordParamsFromHuman>;
  private ai: ReturnType<typeof deJongParamsFromAI>;
  state: ManifoldState;
  private step = -64;
  private address = 1;
  private u = 0;
  private v = 0;
  private x = 0;
  private y = 0;
  private z = 0;
  private dx = 0;
  private dy = 0;
  private dz = 0;
  private speed = 0;
  private radiusSquared = 0;

  constructor(state: ManifoldState) {
    this.state = state;
    this.human = cliffordParamsFromHuman(state);
    this.ai = deJongParamsFromAI(state);
    for (let i = 1; i < PRIME; i++) {
      this.phase[2 * i] = Math.cos(TAU * i / PRIME);
      this.phase[2 * i + 1] = Math.sin(TAU * i / PRIME);
    }
  }

  restart(state: ManifoldState) {
    this.state = state;
    this.human = cliffordParamsFromHuman(state);
    this.ai = deJongParamsFromAI(state);
    this.step = -64;
    this.address = 1;
    this.u = this.v = 0;
    this.radiusSquared = 0;
  }

  advance(limit: number) {
    const h = this.human, j = this.ai;
    const { energy, valence, complexity, novelty, introspection, focus } = this.state;
    const blend = 0.24 + 0.39 * novelty;
    const radius = 0.78 + 0.43 * focus;
    const width = 0.48 + 0.26 * complexity;
    const height = 0.19 + 0.57 * energy;
    const saddle = 0.07 + 0.59 * complexity;
    const end = Math.min(COUNT, this.step + limit);
    for (; this.step < end; this.step++) {
      // Write in the order of an earlier phase. Neighbors then share a short
      // history of returns, giving us a material strand through the cloud.
      const k = 2 * ((this.address * 64) % PRIME);
      const co = this.phase[k], si = this.phase[k + 1];
      const p = 1.01 * co + (0.90 + 0.11 * focus) * this.u;
      const q = 1.03 * si + (0.81 + 0.16 * energy) * this.v;
      const cx = Math.sin(h.a * q) + h.c * Math.cos(h.a * p);
      const cy = Math.sin(h.b * p) + h.d * Math.cos(h.b * q);
      const s = p + 0.24 * cx, t = q + 0.24 * cy;
      const jx = Math.sin(j.a * t) - Math.cos(j.b * s);
      const jy = Math.sin(j.c * s) - Math.cos(j.d * t);
      this.u = cx + blend * (jx - cx);
      this.v = cy + blend * (jy - cy);

      const cs = co * co - si * si, sn = 2 * si * co; // doubled angle
      const twist = 1.3 * (introspection - 0.5) + (0.18 + 1.06 * novelty) * sn;
      const ct = Math.cos(twist), st = Math.sin(twist);
      const radial = radius + width * this.u * ct - height * this.v * st;
      const x = radial * cs;
      const y = width * this.u * st + height * this.v * ct + saddle * 2 * cs * sn + 0.26 * valence * cs;
      const z = radial * sn * (0.79 + 0.26 * focus);
      const dx = x - this.x, dy = y - this.y, dz = z - this.z;
      const speed = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (this.step >= 0) {
        const i = (this.address - 1) * STRIDE;
        const cosine = (dx * this.dx + dy * this.dy + dz * this.dz) / Math.max(1e-8, speed * this.speed);
        this.samples[i] = x;
        this.samples[i + 1] = y;
        this.samples[i + 2] = z;
        this.samples[i + 3] = 1 / (1 + 0.8 * speed);
        this.samples[i + 4] = 0.5 - 0.5 * Math.max(-1, Math.min(1, cosine));
        this.radiusSquared = Math.max(this.radiusSquared, x * x + y * y + z * z);
      }
      this.x = x; this.y = y; this.z = z;
      this.dx = dx; this.dy = dy; this.dz = dz; this.speed = speed;
      this.address = (this.address * 2) % PRIME;
    }
    if (this.step < COUNT) return false;
    if (this.radiusSquared > MAX_RADIUS * MAX_RADIUS) {
      const scale = MAX_RADIUS / Math.sqrt(this.radiusSquared);
      for (let i = 0; i < COUNT * STRIDE; i += STRIDE) {
        this.samples[i] *= scale;
        this.samples[i + 1] *= scale;
        this.samples[i + 2] *= scale;
      }
    }
    // Follow the center of a single strand through two turns. Average across
    // its width so the thread doesn't zigzag between individual dust grains.
    for (let k = 0; k < FILAMENT_COUNT; k++) {
      const dst = (COUNT + k) * STRIDE;
      const center = 8900 + 4 * k;
      for (let channel = 0; channel < STRIDE; channel++) {
        let sum = 0;
        for (let j = -8; j <= 8; j++) sum += (9 - Math.abs(j)) * this.samples[(center + j) * STRIDE + channel];
        this.samples[dst + channel] = sum / 81;
      }
    }
    return true;
  }
}

const vertexShader = `
  attribute vec3 targetPosition;
  attribute vec2 signature, targetSignature;
  uniform float morph, pixelScale;
  varying vec2 grain;
  varying float depth;
  void main() {
    grain = mix(signature, targetSignature, morph);
    vec4 eye = modelViewMatrix * vec4(mix(position, targetPosition, morph), 1.0);
    depth = smoothstep(3.8, 8.4, 12.6 + eye.z);
    gl_PointSize = max(1.0, pixelScale * (2.2 + 1.5 * depth + grain.x) * 6.3 / -eye.z);
    gl_Position = projectionMatrix * eye;
  }
`;

const pointShader = `
  uniform vec3 sand, glass, heat, bead, strike;
  varying vec2 grain;
  varying float depth;
  void main() {
    vec2 uv = 2.0 * gl_PointCoord - 1.0;
    float rr = dot(uv, uv);
    if (rr >= 1.0) discard;
    float hot = smoothstep(0.46, 0.83, 0.55 * grain.x + 0.45 * grain.y + 0.14 * depth);
    vec3 dust = mix(sand, glass, 0.38 + 0.60 * depth);
    vec3 pigment = mix(dust, heat, hot);
    float core = exp(-7.0 * rr);
    vec3 light = mix(pigment, mix(strike, bead, grain.x), core * hot * 0.46);
    float halo = (0.64 * core + 0.36 * exp(-2.4 * rr)) * (1.0 - rr);
    gl_FragColor = vec4(light, halo * (0.095 + 0.17 * depth + 0.10 * hot));
    #include <colorspace_fragment>
  }
`;

const filamentShader = `
  uniform vec3 ink, heat;
  varying vec2 grain;
  varying float depth;
  void main() {
    gl_FragColor = vec4(mix(ink, heat, grain.y), (0.045 + 0.16 * grain.x) * (0.45 + depth));
    #include <colorspace_fragment>
  }
`;

function referenceFrame() {
  const vertices: number[] = [];
  const r = 1.87;
  for (let i = 0; i < 192; i++) {
    const a = TAU * i / 192, b = TAU * (i + 1) / 192;
    const c = Math.cos(a), s = Math.sin(a);
    vertices.push(r * c, 0, r * s, r * Math.cos(b), 0, r * Math.sin(b));
    if (i % 4 === 0) {
      const tip = r + (i % 16 === 0 ? 0.075 : 0.031);
      vertices.push(r * c, 0, r * s, tip * c, 0, tip * s);
      vertices.push(r * c, r * s, 0, r * Math.cos(a + 0.008), r * Math.sin(a + 0.008), 0);
    }
  }
  return new BufferGeometry().setAttribute("position", new Float32BufferAttribute(vertices, 3));
}

export interface Manifold3D {
  setState(state: ManifoldState, onMorph?: (progress: number) => void): void;
  setAutoOrbit(enabled: boolean): void;
  resetView(): void;
  dispose(): void;
}

export function createManifold3D(
  canvas: HTMLCanvasElement,
  initial: ManifoldState,
  onReady: (ready: boolean) => void,
): Manifold3D {
  const frame = canvas.parentElement ?? canvas;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const css = getComputedStyle(document.documentElement);
  function color(name: string) {
    const value = css.getPropertyValue(name).trim();
    if (!value) throw new Error(`Missing manifold palette token ${name}`);
    return new Color(value);
  }
  const ground = color("--ground"), sandDim = color("--sand-dim");
  const uniforms = {
    morph: { value: 1 }, pixelScale: { value: 1 },
    sand: { value: color("--sand") }, glass: { value: color("--glass") }, heat: { value: color("--heat") },
    bead: { value: color("--bead") }, strike: { value: color("--strike") }, ink: { value: color("--ink") },
  };
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: true, depth: false, stencil: false });
  if (!gl) throw new Error("WebGL2 unavailable");
  const renderer = new WebGLRenderer({ canvas, context: gl });
  renderer.setClearColor(ground);
  const scene = new Scene();
  const camera = new PerspectiveCamera(34, 1, 0.1, 20);
  const orbit = new Orbit(initial);
  const from = new InterleavedBuffer(new Float32Array(orbit.samples.length), STRIDE).setUsage(DynamicDrawUsage);
  const to = new InterleavedBuffer(new Float32Array(orbit.samples.length), STRIDE).setUsage(DynamicDrawUsage);
  const geometry = new BufferGeometry()
    .setAttribute("position", new InterleavedBufferAttribute(from, 3, 0))
    .setAttribute("signature", new InterleavedBufferAttribute(from, 2, 3))
    .setAttribute("targetPosition", new InterleavedBufferAttribute(to, 3, 0))
    .setAttribute("targetSignature", new InterleavedBufferAttribute(to, 2, 3));
  const thread = new BufferGeometry();
  for (const [key, attr] of Object.entries(geometry.attributes)) thread.setAttribute(key, attr);
  geometry.setDrawRange(0, COUNT);
  thread.setDrawRange(COUNT, FILAMENT_COUNT);
  const shading = { vertexShader, uniforms, transparent: true, depthTest: false, depthWrite: false, blending: AdditiveBlending };
  const sparks = new ShaderMaterial({ ...shading, fragmentShader: pointShader });
  const wire = new ShaderMaterial({ ...shading, fragmentShader: filamentShader });
  const grid = referenceFrame();
  const etch = new LineBasicMaterial({ color: sandDim, transparent: true, opacity: 0.32, depthTest: false, depthWrite: false });
  const cloud = new Points(geometry, sparks), filament = new Line(thread, wire);
  cloud.frustumCulled = filament.frustumCulled = false;
  filament.renderOrder = 1; cloud.renderOrder = 2;
  scene.add(new LineSegments(grid, etch), filament, cloud);

  let wanted = initial, building = true, populated = false;
  let notify: ((progress: number) => void) | undefined;
  let duration = MORPH_SECONDS, elapsed = duration;
  let yaw = HOME_YAW, pitch = HOME_PITCH, targetYaw = yaw, targetPitch = pitch;
  let auto = true, drift = 0;
  let pointer: number | null = null, lastX = 0, lastY = 0, touchPending = false;
  let visible = typeof IntersectionObserver === "undefined", lost = false, dead = false, ready = false;
  let width = 0, heightPx = 0, raf = 0, lastTime = 0;

  function wake() {
    if (!raf && !dead && !lost && visible && !document.hidden && !motion.matches && width && heightPx) {
      raf = requestAnimationFrame(draw);
    }
  }
  function pause() {
    cancelAnimationFrame(raf);
    raf = lastTime = 0;
  }
  function draw(now: number) {
    raf = 0;
    if (dead || lost || !visible || document.hidden || motion.matches) return;
    const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0;
    lastTime = now;
    if (!building && orbit.state !== wanted) {
      orbit.restart(wanted);
      building = true;
    }
    if (building && orbit.advance(16_448)) {
      // Retarget from the last *displayed* positions, including interrupted
      // morphs. Only these two uploads change; orbiting just updates the camera.
      const mix = uniforms.morph.value;
      if (populated && mix < 1) {
        for (let i = 0; i < from.array.length; i++) from.array[i] += mix * (to.array[i] - from.array[i]);
      } else {
        from.array.set(populated ? to.array : orbit.samples);
      }
      to.array.set(orbit.samples);
      from.needsUpdate = to.needsUpdate = true;
      duration = notify && orbit.state === wanted ? MORPH_SECONDS : 0.18;
      elapsed = populated ? 0 : duration;
      populated = true;
      building = false;
    }
    if (populated) {
      elapsed = Math.min(duration, elapsed + dt);
      const t = elapsed / duration;
      uniforms.morph.value = duration === MORPH_SECONDS ? t * t * (3 - 2 * t) : 1 - (1 - t) ** 3;
      if (notify && !building && orbit.state === wanted) {
        notify(uniforms.morph.value);
        if (t === 1) notify = undefined;
      }
      if (auto && pointer === null) {
        targetYaw += dt * 0.063;
        targetPitch += 0.045 * (Math.sin(drift + dt * 0.18) - Math.sin(drift));
        drift += dt * 0.18;
      }
      const ease = 1 - Math.exp(-13 * dt);
      yaw += (targetYaw - yaw) * ease;
      pitch += (targetPitch - pitch) * ease;
      const horizontal = 6.3 * Math.cos(pitch);
      camera.position.set(horizontal * Math.sin(yaw), 6.3 * Math.sin(pitch), horizontal * Math.cos(yaw));
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
      if (!ready) { ready = true; onReady(true); }
    }
    if (auto || building || orbit.state !== wanted || elapsed < duration ||
        Math.abs(targetYaw - yaw) + Math.abs(targetPitch - pitch) > 0.0001) wake();
    else lastTime = 0;
  }
  function resize() {
    width = frame.clientWidth;
    heightPx = frame.clientHeight;
    if (!width || !heightPx) { pause(); return; }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, heightPx, false);
    camera.aspect = width / heightPx;
    camera.zoom = Math.min(1, 0.92 * camera.aspect);
    camera.updateProjectionMatrix();
    uniforms.pixelScale.value = dpr * Math.max(0.65, Math.min(1.3, Math.min(width, heightPx) / 420));
    wake();
  }
  function rotate(dx: number, dy: number) {
    targetYaw -= dx * 0.008;
    targetPitch = Math.max(-1.4, Math.min(1.4, targetPitch + dy * 0.008));
    wake();
  }
  function release() {
    const id = pointer;
    pointer = null;
    if (id !== null && canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
  }
  function down(e: PointerEvent) {
    if (!e.isPrimary) { release(); return; }
    if (e.button !== 0) return;
    pointer = e.pointerId; lastX = e.clientX; lastY = e.clientY;
    touchPending = e.pointerType === "touch";
    if (!touchPending) canvas.setPointerCapture(e.pointerId);
  }
  function move(e: PointerEvent) {
    if (pointer !== e.pointerId) return;
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    if (touchPending) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 5) return;
      if (Math.abs(dy) > Math.abs(dx)) { release(); return; }
      canvas.setPointerCapture(e.pointerId);
      touchPending = false;
    }
    lastX = e.clientX; lastY = e.clientY;
    rotate(dx, dy);
  }
  function up(e: PointerEvent) { if (pointer === e.pointerId) release(); }
  function key(e: KeyboardEvent) {
    switch (e.key) {
      case "ArrowLeft": rotate(-18, 0); break;
      case "ArrowRight": rotate(18, 0); break;
      case "ArrowUp": rotate(0, -12); break;
      case "ArrowDown": rotate(0, 12); break;
      default: return;
    }
    e.preventDefault();
  }
  function visibility() {
    if (document.hidden || !visible || motion.matches) { pause(); release(); }
    else wake();
  }
  function contextLost(e: Event) {
    e.preventDefault();
    lost = true; ready = false;
    notify = undefined;
    pause(); release();
    onReady(false);
  }
  function restored() { lost = false; resize(); }
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  canvas.addEventListener("pointerdown", down, options);
  canvas.addEventListener("pointermove", move, options);
  canvas.addEventListener("pointerup", up, options);
  canvas.addEventListener("pointercancel", up, options);
  canvas.addEventListener("lostpointercapture", up, options);
  canvas.addEventListener("keydown", key, options);
  canvas.addEventListener("webglcontextlost", contextLost, options);
  canvas.addEventListener("webglcontextrestored", restored, options);
  document.addEventListener("visibilitychange", visibility, options);
  motion.addEventListener("change", visibility, options);
  const intersection = typeof IntersectionObserver === "undefined" ? null :
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; visibility(); });
  intersection?.observe(frame);
  const sizes = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(resize);
  sizes?.observe(frame);
  window.addEventListener("resize", resize, options);
  resize();

  return {
    setState(state, onMorph) { wanted = state; notify = onMorph; wake(); },
    setAutoOrbit(enabled) { auto = enabled; wake(); },
    resetView() {
      targetYaw = HOME_YAW + TAU * Math.round((yaw - HOME_YAW) / TAU);
      targetPitch = HOME_PITCH; drift = 0; wake();
    },
    dispose() {
      if (dead) return;
      dead = true;
      pause(); release();
      listeners.abort(); sizes?.disconnect(); intersection?.disconnect();
      geometry.dispose(); thread.dispose(); grid.dispose();
      sparks.dispose(); wire.dispose(); etch.dispose();
      renderer.dispose();
    },
  };
}
