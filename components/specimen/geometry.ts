import * as THREE from "three";

import type { Bead, Specimen, Tube } from "@/lib/specimen/grow";

const RADIAL = 16;
const TAU = Math.PI * 2;
const { lerp, smoothstep } = THREE.MathUtils;

export interface PathSample {
  center: THREE.Vector3;
  axis: THREE.Vector3;
  normal: THREE.Vector3;
  side: THREE.Vector3;
  radius: number;
  arc: number;
  t: number;
  heat: number;
  arrival: number;
  shelter: THREE.Vector3;
}

export interface TubePath {
  tube: Tube;
  id: number;
  seed: number;
  samples: PathSample[];
}

export interface PickRange {
  bounds: THREE.Box3;
  start: number;
  count: number;
}

export function seedOf(key: string) {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  return (h >>> 0) / 4294967296;
}

function lattice(x: number, y: number, z: number) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 2246822519);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function noise(x: number, y: number, z: number) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
  const u = smoothstep(x - i, 0, 1), v = smoothstep(y - j, 0, 1), w = smoothstep(z - k, 0, 1);
  const row = (dy: number, dz: number) => lerp(lattice(i, j + dy, k + dz), lattice(i + 1, j + dy, k + dz), u);
  return lerp(lerp(row(0, 0), row(1, 0), v), lerp(row(0, 1), row(1, 1), v), w);
}

function fbm(x: number, y: number, z: number) {
  return 0.57 * noise(x, y, z) + 0.29 * noise(x * 2.03, y * 2.03, z * 2.03)
    + 0.14 * noise(x * 4.13, y * 4.13, z * 4.13);
}

function sampleTube(tube: Tube, id: number): TubePath {
  const controls = tube.points.map(p => new THREE.Vector3(...p));
  const spline = new THREE.CatmullRomCurve3(controls, false, "centripetal");
  const samples: PathSample[] = [];
  const segments = controls.length - 1;
  function append(i: number, f: number) {
    const u = (i + f) / segments;
    const center = spline.getPoint(u);
    const prev = samples[samples.length - 1];
    const arc = prev ? prev.arc + center.distanceTo(prev.center) : 0;
    let radius = lerp(tube.radii[i], tube.radii[i + 1], f);
    if (tube.kind !== "trunk") radius *= 1 + 0.32 * Math.exp(-arc / (tube.radii[0] * 3));
    if (!tube.cut) radius *= 1 - 0.62 * smoothstep(u, tube.kind === "trunk" ? 0.978 : 0.9, 1);
    const liveTip = tube.status === "live" ? 0.69 * smoothstep(u, 0.82, 1) : 0;
    samples.push({
      center, axis: new THREE.Vector3(), normal: new THREE.Vector3(), side: new THREE.Vector3(),
      radius, arc, shelter: new THREE.Vector3(), arrival: 0, t: lerp(tube.t[i], tube.t[i + 1], f),
      heat: Math.max(liveTip, lerp(tube.heat[i], tube.heat[i + 1], f)),
    });
  }
  for (let i = 0; i < segments; i++) {
    const distance = controls[i].distanceTo(controls[i + 1]);
    const steps = THREE.MathUtils.clamp(Math.ceil(distance / 0.075), tube.kind === "twig" ? 1 : 2, 12);
    for (let j = 0; j < steps; j++) append(i, j / steps);
  }
  append(segments - 1, 1);

  const transport = new THREE.Quaternion();
  for (let i = 0; i < samples.length; i++) {
    const s = samples[i];
    s.axis.subVectors(samples[Math.min(i + 1, samples.length - 1)].center, samples[Math.max(0, i - 1)].center).normalize();
    if (i === 0) s.normal.set(Math.abs(s.axis.x) > 0.85 ? 0 : 1, 0, Math.abs(s.axis.x) > 0.85 ? 1 : 0);
    else s.normal.copy(samples[i - 1].normal).applyQuaternion(transport.setFromUnitVectors(samples[i - 1].axis, s.axis));
    s.side.crossVectors(s.axis, s.normal).normalize();
    s.normal.crossVectors(s.side, s.axis).normalize();
  }
  return { tube, id, seed: seedOf(tube.id), samples };
}

// Approximate contact shade in the direction of neighbouring glass. The grid is used once during growth.
function shadeJunctions(paths: TubePath[]) {
  const cell = 0.36;
  type Occluder = { sample: PathSample; id: number };
  const bins = new Map<string, Occluder[]>();
  const key = (x: number, y: number, z: number) => x + "/" + y + "/" + z;
  for (const path of paths) {
    let last = -Infinity;
    for (const s of path.samples) {
      if (s.arc - last < Math.max(0.06, s.radius)) continue;
      last = s.arc;
      const p = s.center;
      const k = key(Math.floor(p.x / cell), Math.floor(p.y / cell), Math.floor(p.z / cell));
      const bin = bins.get(k) ?? [];
      bin.push({ sample: s, id: path.id });
      bins.set(k, bin);
    }
  }
  const delta = new THREE.Vector3();
  for (const path of paths) for (const s of path.samples) {
    const x = Math.floor(s.center.x / cell), y = Math.floor(s.center.y / cell), z = Math.floor(s.center.z / cell);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) {
      const bin = bins.get(key(x + i, y + j, z + k));
      if (!bin) continue;
      for (const o of bin) {
        if (o.id === path.id && Math.abs(o.sample.arc - s.arc) < s.radius * 3) continue;
        delta.subVectors(o.sample.center, s.center);
        const d = delta.length();
        const reach = s.radius + o.sample.radius * 2.4;
        if (d < 0.0001 || d >= reach) continue;
        s.shelter.addScaledVector(delta, (1 - d / reach) * 0.75 / d);
      }
    }
    s.shelter.clampLength(0, 1);
  }
}

/** Electrical distance from the root, shared by the glass, plasma and sparks at every fork. */
export function buildPaths(specimen: Specimen) {
  const paths = specimen.tubes.map(sampleTube);
  const trunk = paths.find(p => p.tube.kind === "trunk")!.samples;
  let longest = 0;
  for (const { tube, samples } of paths) {
    let start = 0;
    if (tube.kind !== "trunk") {
      const y = samples[0].center.y;
      const i = trunk.findIndex(s => s.center.y <= y);
      if (i < 0) start = trunk[trunk.length - 1].arc;
      if (i > 0) {
        const a = trunk[i - 1], b = trunk[i];
        start = lerp(a.arc, b.arc, (a.center.y - y) / (a.center.y - b.center.y));
      }
    }
    for (const s of samples) s.arrival = start + s.arc;
    longest = Math.max(longest, samples[samples.length - 1].arrival);
  }
  for (const path of paths) for (const s of path.samples) s.arrival /= longest || 1;
  shadeJunctions(paths);
  return paths;
}

/** Weld the sides across the seam. Cap rims have their own vertices and flat normals. */
export function buildTubeBatch(paths: TubePath[], threads: ReadonlyMap<string, number>) {
  const position: number[] = [], indices: number[] = [];
  const attr = {
    aTube: [] as number[], aThread: [] as number[], aStatus: [] as number[], aHeat: [] as number[],
    aT: [] as number[], aCut: [] as number[], aSeed: [] as number[], aArc: [] as number[],
    aRidge: [] as number[], aArrival: [] as number[], aShelter: [] as number[], aTip: [] as number[],
  };
  const ranges: PickRange[] = [];
  const dir = new THREE.Vector3(), point = new THREE.Vector3();
  for (const { tube, id, seed, samples } of paths) {
    const radial = tube.kind === "twig" ? 12 : RADIAL;
    const first = position.length / 3, start = indices.length, bounds = new THREE.Box3();
    const status = tube.status === "live" ? 2 : tube.status === "shipped" ? 1 : 0;
    const thread = threads.get(tube.thread ?? "") ?? 0;
    const length = samples[samples.length - 1].arc;
    const vertex = (p: THREE.Vector3, s: PathSample, ridge: number, cut: number, shade = 0) => {
      position.push(p.x, p.y, p.z);
      bounds.expandByPoint(p);
      attr.aTube.push(id);
      attr.aThread.push(thread);
      attr.aStatus.push(status);
      attr.aHeat.push(s.heat);
      attr.aT.push(s.t);
      attr.aCut.push(cut);
      attr.aSeed.push(seed);
      attr.aArc.push(s.arc);
      attr.aRidge.push(ridge);
      attr.aShelter.push(shade);
      attr.aArrival.push(s.arrival);
      attr.aTip.push(tube.cut ? 0 : smoothstep(s.arc, length * 0.85, length));
    };
    for (let i = 0; i < samples.length; i++) {
      const s = samples[i];
      const twist = 0.38 * Math.sin(s.arc * 1.8 + seed * TAU) + seed * TAU;
      for (let k = 0; k < radial; k++) {
        const a = TAU * k / radial;
        dir.copy(s.normal).multiplyScalar(Math.cos(a)).addScaledVector(s.side, Math.sin(a));
        const grain = fbm(s.center.x * 3.6 + dir.x * 1.65 + seed * 59, s.center.y * 3.6 + dir.y * 1.65, s.center.z * 3.6 + dir.z * 1.65);
        const flute = Math.cos(4 * a + twist) * 0.65 + Math.cos(3 * a - twist * 1.8) * 0.35;
        const ridge = THREE.MathUtils.clamp(grain + 0.36 * flute, 0, 1);
        const surface = 1 + (grain - 0.5) * 0.48 + flute * 0.14;
        point.copy(s.center).addScaledVector(dir, s.radius * surface);
        if (tube.cut && i === samples.length - 1) {
          point.addScaledVector(s.axis, s.radius * surface * 0.42 * Math.cos(a));
        }
        vertex(point, s, ridge, 0, Math.max(0, s.shelter.dot(dir)));
        if (i === 0) continue;
        const prev = first + (i - 1) * radial, next = (k + 1) % radial;
        indices.push(prev + k, prev + next, prev + k + radial, prev + next, prev + next + radial, prev + k + radial);
      }
    }
    for (const end of [false, true]) {
      const i = end ? samples.length - 1 : 0, s = samples[i];
      const ring = first + i * radial, cap = position.length / 3;
      const cut = Number(end && tube.cut);
      vertex(s.center, s, 0.35, cut);
      for (let k = 0; k < radial; k++) vertex(point.fromArray(position, (ring + k) * 3), s, 0.35, cut);
      for (let k = 0; k < radial; k++) {
        const a = cap + 1 + k, b = cap + 1 + (k + 1) % radial;
        indices.push(cap, end ? a : b, end ? b : a);
      }
    }
    ranges.push({ start, count: indices.length - start, bounds });
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setIndex(indices);
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  for (const [name, values] of Object.entries(attr)) geometry.setAttribute(name, new THREE.Float32BufferAttribute(values, 1));
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  return { geometry, ranges };
}

/** The shared faceted orb is drawn as a tapered drop in the merge instances' vertex shader. */
export function buildBeads(beads: Bead[], threads: ReadonlyMap<string, number>, material: THREE.ShaderMaterial) {
  const geometry = new THREE.IcosahedronGeometry(1, 1);
  const mesh = new THREE.InstancedMesh(geometry, material, beads.length);
  const transform = new THREE.Object3D();
  const thread: number[] = [], kind: number[] = [], seed: number[] = [], phase: number[] = [];
  beads.forEach((b, i) => {
    const s = seedOf(b.date + "/" + i), outcome = b.kind === "outcome";
    thread.push(threads.get(b.thread ?? "") ?? 0);
    kind.push(Number(outcome));
    seed.push(s);
    phase.push(TAU * seedOf(i + "/glint"));
    transform.position.fromArray(b.p);
    transform.rotation.set(0.2 * Math.sin(s * TAU), s * TAU, 0.25 * Math.cos(s * TAU));
    const r = b.r * (outcome ? 1.38 : 1);
    transform.scale.set(r, r * (outcome ? 1 : 1.45), r);
    transform.updateMatrix();
    mesh.setMatrixAt(i, transform.matrix);
  });
  for (const [name, values] of Object.entries({ aBeadThread: thread, aBeadKind: kind, aBeadSeed: seed, aBeadPhase: phase })) {
    geometry.setAttribute(name, new THREE.InstancedBufferAttribute(Float32Array.from(values), 1));
  }
  mesh.instanceMatrix.needsUpdate = true;
  mesh.computeBoundingBox();
  mesh.computeBoundingSphere();
  return mesh;
}
