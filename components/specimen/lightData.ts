import { built, builtDate, builtSpan, STATUS_WORD, type Outcome } from "@/content/built";
import snapshot from "@/content/history/history.snapshot.json";
import { OUTSIDE_WORK, threads } from "@/content/history/threads";
import { ERAS } from "@/lib/specimen/eras";
import { grow, makeDepth, type Bead, type Snapshot, type Tube } from "@/lib/specimen/grow";
import { FulguriteEngine, type StageEvents } from "./FulguriteEngine";

export type Inspection = { title: string; detail: string; note?: string; href?: string };
const items = new Map(built.map(b => [b.id, b]));
const threadInfo = new Map([...threads, OUTSIDE_WORK].map(t => [t.id, t]));
const PRIVATE = "Private work. Only the outside of this branch is public.";

const outcomeKey = (bead: Bead) => [bead.item, bead.date, ...bead.p].join("|");

function readRecord() {
  const specimen = grow(snapshot as Snapshot, threads, { built });
  // grow emits each item's outcome beads in source order. Dates can be identical or purely positional.
  const outcomeFor = new Map<string, Outcome>();
  const ordinals = new Map<string, number>();
  for (const bead of specimen.beads) {
    if (bead.kind !== "outcome" || !bead.item) continue;
    const index = ordinals.get(bead.item) ?? 0;
    const outcome = items.get(bead.item)?.outcomes?.[index];
    if (outcome) outcomeFor.set(outcomeKey(bead), outcome);
    ordinals.set(bead.item, index + 1);
  }
  const at = makeDepth(specimen.generatedAt);
  const tip = at(specimen.generatedAt);
  const meta = {
    generatedAt: specimen.generatedAt, height: specimen.height, tip,
    tubeCount: specimen.tubes.length, beadCount: specimen.beads.length, outcomeCount: [...ordinals.values()].reduce((a, b) => a + b, 0),
    eras: ERAS.map(e => {
      const start = builtDate(e.from.slice(0, 7));
      const end = builtDate((e.to ?? specimen.generatedAt).slice(0, 7));
      const label = e.id.length === 4 ? e.id : start === end ? start : start + " – " + end;
      return { id: e.id, label, from: at(e.from), to: e.to ? at(e.to) : tip };
    }),
  };
  return { specimen, outcomeFor, meta };
}

let record: ReturnType<typeof readRecord> | undefined;
const getRecord = () => record ??= readRecord();
const repoLink = (name: string | null) => name ? `https://github.com/${name}` : undefined;

export function getSpecimenMeta() { return getRecord().meta; }

export function createFulguriteEngine(host: HTMLElement, events: StageEvents): FulguriteEngine | null {
  if (typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
  try {
    return new FulguriteEngine(host, getRecord().specimen, events);
  } catch (error) {
    console.warn("The sculpture is showing its still plate.", error);
    return null;
  }
}

export function describeTube(tube: Tube): Inspection {
  const item = items.get(tube.item ?? "");
  const thread = threadInfo.get(tube.thread ?? "");
  const title = item?.name ?? tube.label ?? tube.repo?.split("/").pop() ?? thread?.name ?? "The lightning channel";
  const span = item ? builtSpan(item) : `${builtDate(tube.start)} → ${builtDate(tube.end)}`;
  const detail = [item && STATUS_WORD[item.status], tube.cut && "Cut", span].filter(Boolean).join(" · ");
  const note = tube.frosted ? PRIVATE : item?.what ?? thread?.note;
  return { title, detail, note, href: item?.href ?? repoLink(tube.repo) };
}

export function describeBead(bead: Bead): Inspection {
  const item = items.get(bead.item ?? "");
  if (bead.kind === "outcome" && item) {
    const { outcomeFor, specimen } = getRecord();
    const outcome = outcomeFor.get(outcomeKey(bead));
    const figure = outcome?.figure;
    const date = outcome?.date ? builtDate(outcome.date) : builtSpan(item);
    const note = outcome && (figure ? `${figure.n.toLocaleString("en-US")}${figure.unit ?? ""} ${outcome.text}` : outcome.text);
    const fork = specimen.tubes.find(t => t.item === item.id && t.repo);
    return { title: item.name, detail: `Outcome · ${STATUS_WORD[item.status]} · ${date}`, note, href: item.href ?? repoLink(fork?.repo ?? null) };
  }
  return { title: "Merged change", detail: builtDate(bead.date), note: threadInfo.get(bead.thread ?? "")?.name };
}
