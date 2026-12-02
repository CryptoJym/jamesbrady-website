import * as THREE from "three";

import { seedOf, type TubePath } from "./geometry";

/** One connected ribbon per conducting fork. The shader seats it on the camera-facing skin. */
export function plasmaGeometry(paths: TubePath[]) {
  const position: number[] = [], axis: number[] = [], side: number[] = [];
  const arrival: number[] = [], radius: number[] = [], power: number[] = [], index: number[] = [];
  const p = new THREE.Vector3();
  for (const { tube, samples, seed } of paths) {
    if (tube.kind !== "trunk" && (tube.kind !== "branch" || samples[0].radius < 0.046)) continue;
    for (let i = 0; i < samples.length; i++) {
      const s = samples[i], v = position.length / 3;
      const jitter = seedOf(tube.id + "/bolt/" + i) - 0.5;
      p.copy(s.center).addScaledVector(s.normal, jitter * s.radius * 1.18)
        .addScaledVector(s.side, s.radius * 0.45 * Math.sin(i * 1.3 + seed * 17));
      for (const sign of [-1, 1]) {
        position.push(p.x, p.y, p.z);
        axis.push(s.axis.x, s.axis.y, s.axis.z);
        side.push(sign);
        arrival.push(s.arrival);
        radius.push(s.radius);
        power.push(tube.kind === "trunk" ? 1 : 0.54 + seed * 0.31);
      }
      if (i) index.push(v - 2, v - 1, v, v - 1, v + 1, v);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setIndex(index);
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("aAxis", new THREE.Float32BufferAttribute(axis, 3));
  for (const [name, values] of Object.entries({ aSide: side, aRadius: radius, aArrival: arrival, aPower: power })) {
    geometry.setAttribute(name, new THREE.Float32BufferAttribute(values, 1));
  }
  return geometry;
}

/** Each instance is one point. Only a few grains rise from hot glass between strikes. */
export function emberGeometry(paths: TubePath[]) {
  const origin: number[] = [], seed: number[] = [], arrival: number[] = [], idle: number[] = [], glow: number[] = [];
  for (const { tube, samples } of paths) {
    if (tube.frosted || tube.kind === "twig") continue;
    const count = tube.kind === "trunk" ? 30 : 2;
    for (let i = 0; i < count; i++) {
      const s = seedOf(tube.id + "/spark/" + i);
      const sample = samples[i === 0 ? samples.length - 1 : Math.floor(s * samples.length)];
      const p = sample.center.clone().addScaledVector(sample.normal, sample.radius);
      origin.push(p.x, p.y, p.z);
      glow.push(0);
      seed.push(s);
      arrival.push(sample.arrival);
      idle.push(Number(sample.heat > 0.35 && (s > 0.74 || tube.kind === "trunk")));
    }
    const tip = samples[samples.length - 1];
    if (tip.heat > 0.26) {
      origin.push(...tip.center.toArray());
      seed.push(seedOf(tube.id));
      arrival.push(tip.arrival);
      idle.push(tip.heat);
      glow.push(tube.kind === "trunk" ? 0.78 : 0.23);
    }
  }
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0], 3));
  geometry.setAttribute("aOrigin", new THREE.InstancedBufferAttribute(Float32Array.from(origin), 3));
  for (const [name, values] of Object.entries({ aSeed: seed, aArrival: arrival, aIdle: idle, aGlow: glow })) {
    geometry.setAttribute(name, new THREE.InstancedBufferAttribute(Float32Array.from(values), 1));
  }
  geometry.instanceCount = seed.length;
  return geometry;
}
