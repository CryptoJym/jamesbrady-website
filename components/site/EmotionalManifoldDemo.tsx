"use client";

import { memo, useEffect, useId, useRef, useState } from "react";

import type { Manifold3D } from "@/components/specimen/Manifold3D";
import { cliffordParamsFromHuman, deJongParamsFromAI } from "@/lib/attractorMapping";
import type { ManifoldState } from "@/lib/types";

const AXES = [
  { key: "energy", label: "Energy", min: 0 },
  { key: "valence", label: "Valence", min: -100 },
  { key: "complexity", label: "Complexity", min: 0 },
  { key: "novelty", label: "Novelty", min: 0 },
  { key: "introspection", label: "Introspection", min: 0 },
  { key: "focus", label: "Focus", min: 0 },
] as const;
type AxisKey = (typeof AXES)[number]["key"];
type Axes = Record<AxisKey, number>;

const PRESETS = {
  Focused:   { energy: 55, valence: 10, complexity: 20, novelty: 35, introspection: 45, focus: 60 },
  Complex:   { energy: 68, valence: -24, complexity: 98, novelty: 63, introspection: 84, focus: 44 },
  Turbulent: { energy: 96, valence: -82, complexity: 76, novelty: 96, introspection: 16, focus: 12 },
  Still:     { energy: 12, valence: 58, complexity: 8, novelty: 10, introspection: 72, focus: 86 },
} satisfies Record<string, Axes>;
type Preset = keyof typeof PRESETS;
const PRESET_NAMES = Object.keys(PRESETS) as Preset[];
const INITIAL = PRESETS.Focused;

function stateFor(axes: Axes): ManifoldState {
  return {
    energy: axes.energy / 100, valence: axes.valence / 100,
    complexity: axes.complexity / 100, novelty: axes.novelty / 100,
    introspection: axes.introspection / 100, focus: axes.focus / 100,
    dim1: axes.introspection / 100, dim2: axes.focus / 100,
  };
}

// An ink study of the two planar maps for visitors using the static view.
// Round each return before feeding it back so the server and client agree.
const rounded = (v: number) => Math.round(v * 1e6) / 1e6;
const Still = memo(function Still({ axes }: { axes: Axes }) {
  const state = stateFor(axes);
  const h = cliffordParamsFromHuman(state), j = deJongParamsFromAI(state);
  const path: string[] = [];
  for (let strand = 0; strand < 32; strand++) {
    const angle = 2 * Math.PI * strand / 32;
    let x = rounded(1.6 * Math.cos(angle)), y = rounded(1.6 * Math.sin(angle));
    for (let k = 0; k < 96; k++) {
      const nx = strand % 2 ? Math.sin(h.a * y) + h.c * Math.cos(h.a * x) : Math.sin(j.a * y) - Math.cos(j.b * x);
      const ny = strand % 2 ? Math.sin(h.b * x) + h.d * Math.cos(h.b * y) : Math.sin(j.c * x) - Math.cos(j.d * y);
      x = rounded(nx);
      y = rounded(ny);
      if (k >= 6) path.push(`M${(500 + x * 118).toFixed(2)} ${(300 - y * 118).toFixed(2)}h0.01`);
    }
  }
  return (
    <svg className="fga-lens__still" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid meet"
      role="img" aria-label="Ink study of the Clifford and De Jong orbits">
      <path d={path.join("")} />
    </svg>
  );
});

export function EmotionalManifoldDemo() {
  const group = useId();
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<Manifold3D | null>(null);
  const target = useRef<Axes>(INITIAL);
  const orbit = useRef(true);
  const [axes, setAxes] = useState<Axes>(INITIAL);
  const [preset, setPreset] = useState<Preset | null>("Focused");
  const [ready, setReady] = useState(false);
  const [auto, setAuto] = useState(true);
  const [interactive, setInteractive] = useState(false);

  useEffect(() => {
    const node = canvas.current;
    if (!node) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let generation = 0;
    async function syncMotion() {
      const current = ++generation;
      engine.current?.dispose();
      engine.current = null;
      setReady(false);
      setAxes(target.current);
      if (motion.matches || !node) return;
      try {
        const { createManifold3D } = await import("@/components/specimen/Manifold3D");
        if (current !== generation || motion.matches) return;
        engine.current = createManifold3D(node, stateFor(target.current), (shown) => {
          setReady(shown);
          if (!shown) setAxes(target.current);
        });
        engine.current.setAutoOrbit(orbit.current);
      } catch {
        // The static study and all six axes work without a graphics context.
        if (current === generation) setReady(false);
      }
    }
    setInteractive(true);
    void syncMotion();
    motion.addEventListener("change", syncMotion);
    return () => {
      generation++;
      motion.removeEventListener("change", syncMotion);
      engine.current?.dispose();
      engine.current = null;
    };
  }, []);

  function changeAxis(key: AxisKey, value: number) {
    const next = { ...axes, [key]: value };
    target.current = next;
    setAxes(next);
    setPreset(PRESET_NAMES.find((name) => AXES.every(({ key: k }) => PRESETS[name][k] === next[k])) ?? null);
    engine.current?.setState(stateFor(next));
  }

  function choose(name: Preset) {
    const next = PRESETS[name];
    const start = axes;
    target.current = next;
    setPreset(name);
    if (ready && engine.current) {
      engine.current.setState(stateFor(next), (t) => {
        if (t === 1) { setAxes(next); return; }
        const step = { ...start };
        for (const { key } of AXES) step[key] = Math.round(start[key] + (next[key] - start[key]) * t);
        setAxes(step);
      });
    } else {
      setAxes(next);
      engine.current?.setState(stateFor(next));
    }
  }

  function toggleOrbit() {
    orbit.current = !orbit.current;
    setAuto(orbit.current);
    engine.current?.setAutoOrbit(orbit.current);
  }

  const params = cliffordParamsFromHuman(stateFor(axes));
  return (
    <div className={`fga-lens${ready ? " fga-lens--ready" : ""}`} id="emotional-manifold"
      role="group" aria-labelledby="lens-title" aria-describedby="lens-note">
      <p className="fga-lens__flag">Field study · six axes</p>
      <h2 className="fga-lens__title" id="lens-title">The emotional manifold</h2>
      <div className="fga-lens__presets" role="radiogroup" aria-label="Attractor basin">
        {PRESET_NAMES.map((name) => (
          <label key={name} className="fga-lens__preset" data-active={preset === name || undefined}>
            <input type="radio" name={group} value={name} checked={preset === name}
              disabled={!interactive} onChange={() => choose(name)} />
            <span>{name}</span>
          </label>
        ))}
      </div>
      <div className="fga-lens__visual">
        <Still axes={ready ? INITIAL : axes} />
        <canvas ref={canvas} className="fga-lens__c" style={{ touchAction: "pan-y pinch-zoom" }}
          tabIndex={ready ? 0 : -1} role="img" aria-label="3D attractor. Drag or use the arrow keys to orbit." />
        <div className="fga-lens__hud" style={{ position: "absolute" }}>
          <button className="fga-lens__hud-btn" type="button" disabled={!ready}
            onClick={() => engine.current?.resetView()}>Reset view</button>
          <button className="fga-lens__hud-btn" type="button" disabled={!ready}
            aria-pressed={ready && auto} onClick={toggleOrbit}>Auto-orbit</button>
          <span className="fga-lens__params" aria-label="Clifford parameters"
            title="Clifford parameters" style={{ fontVariantNumeric: "tabular-nums" }}>
            a {params.a.toFixed(2)} · b {params.b.toFixed(2)} · c {params.c.toFixed(2)} · d {params.d.toFixed(2)}
          </span>
        </div>
      </div>
      <div className="fga-lens__axes">
        {AXES.map(({ key, label, min }) => (
          <label key={key} className="fga-lens__axis">
            <span>{label}<b aria-hidden="true">{axes[key]}</b></span>
            <input type="range" min={min} max={100} value={axes[key]} aria-label={label}
              disabled={!interactive} onChange={(e) => changeAxis(key, e.currentTarget.valueAsNumber)} />
          </label>
        ))}
      </div>
      <p className="fga-lens__note" id="lens-note">
        I chose these six axes in conversation with a language model. Move one to see where the folds gather
        or pull apart. I use the shape to explore a feeling. It has no clinical scale.
      </p>
    </div>
  );
}
