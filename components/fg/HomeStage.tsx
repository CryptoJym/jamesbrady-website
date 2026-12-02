"use client";

import { useEffect, useRef, useState } from "react";

import type { Descent, FulguriteEngine, Pick } from "@/components/specimen/FulguriteEngine";
import type { getSpecimenMeta, Inspection } from "@/components/specimen/lightData";
import StrikeFilm from "./StrikeFilm";

const SRCSET = [450, 640, 900].map(w => `/specimen/plate-${w}.webp ${w}w`).join(", ");
type Era = ReturnType<typeof getSpecimenMeta>["eras"][number] & { el: HTMLElement; thread: string | null };
type Tip = { title: string; detail: string; x: number; y: number };
const unit = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => { const k = unit(x); return k * k * (3 - 2 * k); };

function descentAt(eras: Era[], tip: number, tipEnd: Element | null, doors: Element | null) {
  const vh = window.innerHeight, mid = vh / 2, lead = vh * 0.55;
  const whole = { view: null, label: "Whole specimen" };
  if (!eras.length) return whole;
  const rects = eras.map(e => e.el.getBoundingClientRect());
  const first = eras[0], top = rects[0].top;
  function at(depth: number, engagement: number, era: Era, label = era.label) {
    const view: Descent = { depth, engagement, thread: era.thread };
    return { view, label: `${label} · ${Math.round(depth * 100)}% depth` };
  }
  if (top >= mid + lead) return whole;
  if (top > mid) return at(first.from, ease((mid + lead - top) / lead), first);
  for (let i = 0; i < eras.length; i++) {
    const era = eras[i], next = eras[i + 1], r = rects[i];
    const end = rects[i + 1]?.top ?? r.bottom;
    if (mid >= end) continue;
    // Some record eras overlap in time. Visit both dated endpoints and glide between them at the page boundary.
    let exit = Math.min(r.bottom, end);
    if (next && Math.abs(era.to - next.from) > 0.001) exit = Math.min(exit, end - Math.min(vh * 0.22, (end - r.top) * 0.16));
    const f = unit((mid - r.top) / Math.max(1, exit - r.top));
    const bridge = ease((mid - exit) / Math.max(1, end - exit));
    const depth = era.from + (era.to - era.from) * f + ((next?.from ?? era.to) - era.to) * bridge;
    return at(depth, 1, era);
  }
  const last = eras[eras.length - 1];
  const end = tipEnd?.getBoundingClientRect().bottom ?? rects[rects.length - 1].bottom;
  const doorTop = doors?.getBoundingClientRect().top ?? end + lead;
  // Hold while the tip is read. Complete the pullback as the doors take the stage.
  const remaining = document.documentElement.scrollHeight - vh - window.scrollY;
  const finish = Math.min(doorTop - mid, remaining);
  const start = Math.min(finish - lead * 0.35, Math.max(end - mid, finish - lead));
  const engagement = ease(finish / Math.max(1, finish - start));
  return engagement > 0 ? at(tip, engagement, last, "The tip") : whole;
}

export default function HomeStage() {
  const host = useRef<HTMLDivElement>(null);
  const engine = useRef<FulguriteEngine | null>(null);
  const dismiss = useRef<() => void>(() => {});
  const closeButton = useRef<HTMLButtonElement>(null);
  const [live, setLive] = useState(false);
  const [spin, setSpin] = useState(true);
  const [manual, setManual] = useState(false);
  const [depth, setDepth] = useState("Whole specimen");
  const [tip, setTip] = useState<Tip | null>(null);
  const [card, setCard] = useState<Inspection | null>(null);

  useEffect(() => {
    const stage = host.current;
    if (!stage) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const wide = window.matchMedia("(min-width: 901px)");
    const listeners = new AbortController(), signal = listeners.signal;
    let version = 0;
    let eras: Era[] = [], tipDepth = 1;
    const tipEnd = document.getElementById("tip-end") ?? document.querySelector(".fg-tip");
    const doors = document.querySelector(".fg-doors");
    let hovered: string | null = null, focused: string | null = null, fork: string | null = null;
    let pointerLast = false;
    let pinned: Pick | null = null;

    function place() {
      if (!engine.current || document.hidden) return;
      const location = wide.matches ? descentAt(eras, tipDepth, tipEnd, doors) : { view: null, label: "Whole specimen" };
      engine.current.setDescent(location.view);
      setDepth(location.label);
      if (stage?.parentElement) stage.parentElement.dataset.view = location.view ? "descent" : "whole";
    }
    const hitThread = (hit: Pick | null) => hit?.kind === "tube" ? hit.tube.thread : hit?.bead.thread ?? null;
    function highlight() {
      const prose = pointerLast ? hovered ?? focused : focused ?? hovered;
      const id = (pinned ? null : fork) ?? prose ?? hitThread(pinned);
      if (id && stage!.dataset.lit !== id) stage!.dataset.lit = id;
      if (!id) delete stage!.dataset.lit;
      engine.current?.setHighlight(id);
    }
    const threadAt = (target: EventTarget | null) =>
      target instanceof Element ? target.closest<HTMLElement>("[data-thread]")?.dataset.thread ?? null : null;
    function clearCard() {
      pinned = null;
      engine.current?.setPinned(false);
      setCard(null);
      highlight();
    }
    dismiss.current = () => { clearCard(); engine.current?.canvas.focus({ preventScroll: true }); };

    function fallback() {
      engine.current = null;
      setLive(false);
      setTip(null);
      setManual(false);
      setSpin(true);
      fork = null;
      clearCard();
    }
    async function mount() {
      const ticket = ++version;
      engine.current?.dispose();
      fallback();
      if (reduce.matches) return;
      try {
        const data = await import("@/components/specimen/lightData");
        if (ticket !== version || signal.aborted || reduce.matches) return;
        const meta = data.getSpecimenMeta();
        tipDepth = meta.tip;
        eras = meta.eras.flatMap(era => {
          const el = document.querySelector<HTMLElement>(`[data-era="${era.id}"]`);
          return el ? [{ ...era, el, thread: el.dataset.thread ?? el.querySelector<HTMLElement>("[data-thread]")?.dataset.thread ?? null }] : [];
        });
        const describe = (hit: Pick) => hit.kind === "tube" ? data.describeTube(hit.tube) : data.describeBead(hit.bead);
        engine.current = data.createFulguriteEngine(stage!, {
          ready() { setLive(true); },
          fallback,
          orbit(changed, spinning) { setManual(changed); setSpin(spinning); },
          hover(hit, x, y) {
            fork = hitThread(hit);
            highlight();
            if (pinned || !hit) { setTip(null); return; }
            const { title, detail } = describe(hit);
            setTip({ title, detail, x: Math.max(8, Math.min(x + 14, window.innerWidth - 296)), y: Math.max(8, Math.min(y + 12, window.innerHeight - 84)) });
          },
          inspect(hit) {
            pinned = hit;
            setTip(null);
            setCard(hit ? describe(hit) : null);
            engine.current?.setPinned(!!hit);
            highlight();
          },
        });
        highlight();
        place();
      } catch (error) {
        if (ticket !== version || signal.aborted) return;
        console.warn("The sculpture is showing its still plate.", error);
        engine.current?.dispose();
        fallback();
      }
    }
    document.addEventListener("pointerover", e => { hovered = threadAt(e.target); pointerLast = true; highlight(); }, { signal });
    document.addEventListener("pointerout", e => { hovered = threadAt(e.relatedTarget); highlight(); }, { signal });
    document.addEventListener("focusin", e => { focused = threadAt(e.target); pointerLast = false; highlight(); }, { signal });
    document.addEventListener("focusout", e => { focused = threadAt(e.relatedTarget); highlight(); }, { signal });
    document.addEventListener("keydown", e => { if (pinned && e.key === "Escape") dismiss.current(); }, { signal });
    window.addEventListener("scroll", place, { signal, passive: true });
    window.addEventListener("resize", place, { signal });
    document.addEventListener("visibilitychange", place, { signal });
    wide.addEventListener("change", place, { signal });
    reduce.addEventListener("change", mount, { signal });
    void mount();
    return () => {
      version++;
      listeners.abort();
      engine.current?.dispose();
      engine.current = null;
    };
  }, []);

  useEffect(() => { if (card) closeButton.current?.focus({ preventScroll: true }); }, [card]);

  return (
    <>
      <div className="fg-sculpt" ref={host} data-sculpture data-sculpture-state={live ? "live-3d" : "poster"}>
        <div className="fg-sculpt__cam">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="fg-sculpt__plate" data-layer="plate" src="/specimen/plate-640.webp" srcSet={SRCSET}
            sizes="(min-width: 901px) calc(50vh - 48px), 27vh" width={450} height={900}
            alt="A branching glass fulgurite grown from James Brady’s work." fetchPriority="high" decoding="async" />
        </div>
      </div>
      {live && (
        <div className="fg-stage-hud" role="group" aria-label="Sculpture controls">
          <button type="button" className="fg-hud-btn" onClick={() => engine.current?.strike()}>Strike</button>
          <button type="button" className="fg-hud-btn" onClick={() => engine.current?.setAutoSpin(!spin)}>{spin ? "Pause spin" : "Auto-spin"}</button>
          <button type="button" className="fg-hud-btn" disabled={!manual} onClick={() => engine.current?.resetOrbit()}>Reset</button>
          <span className="fg-hud-depth">{depth}</span>
        </div>
      )}
      <StrikeFilm />
      {tip && <div className="specimen-tip" role="tooltip" style={{ left: tip.x, top: tip.y }}><b>{tip.title}</b><span>{tip.detail}</span></div>}
      {card && (
        <aside className="specimen-card" aria-label={card.title}>
          <button ref={closeButton} type="button" className="fg-hud-btn" onClick={() => dismiss.current()} aria-label="Close inspection">Close</button>
          <h3>{card.title}</h3><p>{card.detail}</p>
          {card.note && <p>{card.note}</p>}
          {card.href && <a href={card.href}>Open project</a>}
        </aside>
      )}
    </>
  );
}
