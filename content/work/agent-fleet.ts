import type { WorkEntry } from "@/lib/content/types";

export const entry: WorkEntry = {
  collection: "work",
  slug: "agent-fleet",
  title: "The Utlyze agent fleet",
  kicker: "Running AI agents",
  categories: ["products", "experiments"],
  answerCapsule:
    "Utlyze runs AI agents across nine Macs. The fleet assigns jobs, passes work between agents and tracks what reaches a production branch. In one August trial the fleet peaked at 102 parallel agents. Only one pull request reached a production branch that day. Two days later, with fewer runs, 78 pull requests merged.",
  summary:
    "We ran 102 agents at once and merged one change that day. What we fixed, what we count now and a six-message experiment you can try.",
  datePublished: "2026-12-26",
  dateModified: "2026-12-26",
  entities: ["person:james", "org:utlyze"],
  stack: ["macOS", "GitHub", "Beads", "BORG", "Plimsoll", "User Lab"],
  timeframe: { start: "2026-08" },
  anonymized: false,
  footFacts: [
    { count: 9, unit: "Macs", method: "Distinct machines in the December 19–26 intake audit." },
    { count: 16093, unit: "requests in a week", method: "Arrivals across those Macs, December 19–26. Four older requests were excluded." },
  ],
  deltas: [
    {
      metric: "Pull requests merged on two days of the same August trial",
      before: "1 on Sunday",
      after: "78 on Tuesday",
      method: "Daily merge records across six repositories. The mix and volume of work differed. Multiple repairs took place between readings.",
      timeframe: "August 23 and 25, 2026",
    },
  ],
  proof: [
    {
      label: "Try the six-message queue",
      url: "https://www.utlyze.com/notes/agent-queue#queue-replay",
      method: "Change a hold or make a chat busy. The controls use fictional messages grouped as in the December audit.",
      capturedAt: "2026-12-26",
    },
    {
      label: "Audit the counts and download the example",
      url: "https://github.com/h3ro-dev/utlyze-labs-notes/tree/main/data/2026-12-26-agent-queue",
      method: "Anonymized totals, two comparisons and three later readings. The Python script checks the arithmetic and all 512 possible states of the example.",
      capturedAt: "2026-12-26",
    },
    {
      label: "Read the August trial log",
      url: "https://www.utlyze.com/notes/ox-alpha-week",
      method: "See the daily run and merge counts, the failed handoffs and the production fixes. The fifth day is partial.",
      capturedAt: "2026-12-26",
    },
    {
      label: "Test the job IDs your scheduler selects",
      url: "https://huggingface.co/datasets/Cryptojim/agent-queue-transitions",
      method: "A deliberately faulty scheduler gets all 512 counts right and picks the wrong jobs in 176 cases. The synthetic test includes a Python checker.",
      capturedAt: "2026-12-26",
    },
    {
      label: "BORG shared memory",
      url: "https://github.com/h3ro-dev/borg",
      method: "Source and setup for sharing project context across machines and AI clients.",
      capturedAt: "2026-12-26",
    },
    {
      label: "Plimsoll and the cost of one merge",
      url: "https://github.com/CryptoJym/plimsoll#readme",
      method: "One coding session tied to pull request 28 in Plimsoll’s own repository. No fleet average is implied.",
      capturedAt: "2026-12-26",
    },
    {
      label: "Reproduce the double booking in User Lab",
      url: "https://www.utlyze.com/notes/user-lab-browser-tests",
      method: "A browser exercise and the four checks that caught the failure after 480 had passed.",
      capturedAt: "2026-12-26",
    },
    {
      label: "Get the charts, video and field guide",
      url: "https://github.com/h3ro-dev/utlyze-labs-notes/tree/main/press/2026-12-26",
      method: "A two-page brief, figures with source notes, a captioned video and a queue you can run offline.",
      capturedAt: "2026-12-26",
    },
  ],
  og: {
    image: "/og/agent-fleet.png",
    imageAlt: "James Brady, Utlyze. Running AI agents across nine Macs.",
  },
  body: `## The number I would have put on this page

102 agents running at once.

We did that on Sunday, August 23. Our coding agents started 1,705 runs that day. About four out of five finished the job we gave them.

One pull request made it to a production branch.

I run Utlyze. If I ask an agent to fix something and the person who reported it can still reproduce the problem, I have the same problem I started with. That Sunday is a good example of why I want to see what happened after the agent finished.

## Where the work went

We found three agents working on the same item. The part of our system that let one agent claim the job had broken. We also found a tool trying to apply finished work to the wrong project. It was looking in the directory where it had been installed.

We repaired the handoffs. On Tuesday the fleet ran 659 times and merged 78 changes. We used the same model on both days. The jobs varied and we fixed several things at once, so I can't tell you what any one fix was worth.

Over the [five days in the report](https://www.utlyze.com/notes/ox-alpha-week) we merged 147 pull requests in six repositories. We counted only part of the last day.

## Three tools you can use

[BORG](https://github.com/h3ro-dev/borg) lets an agent on another machine pick up a decision and the evidence behind it. I want the next agent to be able to run the check again.

[Plimsoll](/work/plimsoll) connects the cost of a coding session to a change in the code. It reported [$48.46 for one session](https://www.utlyze.com/labs/one-change) that helped build an alarm for missing cost records. I can show you the change that merged. I can't tell you what we paid for the review.

[User Lab](https://www.utlyze.com/notes/user-lab-browser-tests) tries the things people do in a browser. We lost a reply after a booking went through, refreshed the tab and tried again. We got two bookings. All 480 earlier checks had passed.

## What would another Mac do right now?

In December we counted 16,093 incoming requests across 14,473 chats in seven days on nine Macs. Six messages at the end of that count were enough to show us another mistake.

One screen said six were waiting. A second count said three. All six were on hold. Adding a machine would have done absolutely nothing for those messages.

[Try the six-message queue](https://www.utlyze.com/notes/agent-queue#queue-replay) or [watch it in 40 seconds](https://www.youtube.com/watch?v=-4EkhuQrmAQ). Release message 02. Then release 01. You just doubled the number of messages you want handled. How many more agents can you put to work?

No more than before. Both messages are in the same chat. Under [our rule](https://huggingface.co/spaces/Cryptojim/agent-queue), the count stays at one and the next job changes from 02 to 01. That's why I want to see the ID.`,
};
