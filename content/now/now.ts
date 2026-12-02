import type { NowEntry } from "@/lib/content/types";

/**
 * The single hand-edited /now entry. Updated on 2026-12-02.
 * No auto-generation from GitHub activity: this note is written by hand,
 * while the public-record metrics beside it compute from the repository snapshot.
 */
export const now: NowEntry = {
  collection: "now",
  slug: "now",
  title: "Building live AI operations and research systems",
  updated: "2026-12-02",
  answerCapsule:
    "James Brady is currently building production AI operating systems for client businesses at Utlyze, scaling search and AI-visibility engineering at New Reward, and running active multi-agent research projects across a local fleet of Macs. New research systems are published on this site only once they carry real measurements and stated methods.",
  summary:
    "Production AI operating systems at Utlyze, AI-visibility engineering at New Reward, and active multi-agent research projects.",
  datePublished: "2026-08-11",
  dateModified: "2026-12-02",
  entities: ["person:james", "org:utlyze", "org:new-reward"],
  proof: [
    {
      label: "This page",
      artifact: "/now",
      method: "Hand-edited. The age indicator is computed from the entry's own `updated` field at render time.",
      capturedAt: "2026-12-02",
    },
  ],
  og: {
    image: "/og/default.png",
    imageAlt: "James Brady — what I'm working on now",
  },
  body: `I am currently focused on three fronts: building custom AI operating systems for real client businesses through Utlyze, engineering search and AI-answer visibility systems through New Reward, and running ongoing multi-agent research across my local fleet of Macs.

Most active production work ships in private client repositories or directly to live systems rather than public pull requests. What graduates from research into public tools or cleared client case studies appears on this site once it carries real numbers and a plain method behind them.`,
};
