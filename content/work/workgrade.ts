import type { WorkEntry } from "@/lib/content/types";

export const entry: WorkEntry = {
  collection: "work",
  slug: "workgrade",
  title: "Workgrade",
  kicker: "Testing a shift change",
  categories: ["products", "experiments"],
  answerCapsule:
    "Workgrade is an evaluation project operated by Utlyze. James Brady’s team tested whether AI agents could close a simulated hotel shift after a handoff. Adding three missing change orders to a status note brought completed shifts from 41 to 71 across 123 paired attempts at three fictional hotels.",
  summary:
    "The AI balanced the register and tried to text the wrong guest. We used a simulated hotel to find out what got lost between shifts.",
  datePublished: "2026-12-26",
  dateModified: "2026-12-26",
  entities: ["person:james", "org:utlyze"],
  publicStudy: { url: "https://workgrade.org/shift/", checkedAt: "2026-12-26" },
  stack: ["Workgrade", "Node.js", "Python"],
  timeframe: { start: "2026-12" },
  anonymized: false,
  footFacts: [
    { count: 3, unit: "simulated hotels", method: "Three fictional properties in the December change-order study." },
    { count: 123, unit: "paired attempts", method: "One status-note comparison per property for each of 41 configurations." },
  ],
  deltas: [
    {
      metric: "Simulated shifts closed",
      before: "41 of 123",
      after: "71 of 123",
      method: "Exploratory replay from the same checkpoint with three missing change orders added. Thirty-three passes gained and three lost.",
      timeframe: "December 13 and 14, 2026",
    },
  ],
  proof: [
    {
      label: "The room change that stopped the close",
      url: "https://www.utlyze.com/notes/the-room-change-that-stopped-the-close",
      method: "The first hotel, the blocked guest message and two versions of the handoff on 27 configurations.",
      capturedAt: "2026-12-26",
    },
    {
      label: "The three-hotel follow-up",
      url: "https://www.utlyze.com/notes/single-note-memory-lookups-vs-repeat-noise",
      method: "The three missing changes, repeat runs, signed source records and the cases that went backwards.",
      capturedAt: "2026-12-26",
    },
    {
      label: "Recount the change orders",
      url: "https://github.com/h3ro-dev/utlyze-labs-notes/tree/main/data/2026-12-16",
      method: "Public data and a Python check. The online option verifies all 2,729 scored runs in the wider study.",
      capturedAt: "2026-12-26",
    },
  ],
  og: {
    image: "/og/workgrade.png",
    imageAlt: "James Brady and Utlyze. With three missing changes, 71 of 123 simulated shifts closed, up from 41.",
  },
  body: `## Would you let this shift close?

The cash in the drawer was $375.04. That was right. The AI was about to text room R207 a balance of $138. The booking had moved to R202 and the balance was $152.

I want to know which one of those things a test is going to catch.

We run [Workgrade](https://workgrade.org/) at Utlyze. We built a fictional hotel where an agent can do the work of a shift, make a mistake and find out what that mistake would keep someone else from doing. In this case, the simulator stopped the message and kept the books open. Nobody got a text.

## The room changed in the morning

In [the first hotel test](https://www.utlyze.com/notes/the-room-change-that-stopped-the-close), we tried the same shift on 27 configurations. The agent could see the original paperwork either way. With a short handoff, four finished the shift. With the whole conversation, 17 did.

That's a lot of history to pass along a room change. How much of the conversation did we really need?

## What the next person would need to know

In the next study we used three hotels. We started at one in the afternoon with the drafts already correct. The original contracts were right there. We also had a collection of notes the agent could search. Those notes went up to the start of the shift.

At 10:30 that morning, three things had changed.

We added those three messages to the handoff and ran [the comparison](https://www.utlyze.com/notes/single-note-memory-lookups-vs-repeat-noise) across 123 paired attempts. With the status note alone, 41 closed. With the changes, 71 closed.

Thirty-three got through that hadn't before. Three went backwards. Those three matter to me. If I'd only looked at the difference between the totals, I wouldn't have known we broke anything.

This was a follow-up in a simulation. We still had 52 attempts that couldn't finish with the messages right in front of them.

## Try it on a handoff you already have

Find the last job where a customer changed something halfway through. Give someone the original order and the handoff that went to the person finishing the work.

Ask them what they would do next. Where would they find the change?

[Compare this with the checks we use in our own business](https://www.utlyze.com/labs/measured#hotel) or [see how work moves between our agents](/work/agent-fleet).`,
};
