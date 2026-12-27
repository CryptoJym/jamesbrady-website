import type { WorkEntry } from "@/lib/content/types";

export const entry: WorkEntry = {
  collection: "work",
  slug: "of-one-family",
  title: "The Of One family",
  kicker: "A thesis in progress",
  categories: ["experiments", "products"],
  answerCapsule:
    "The Of One family is a thesis being tested, not a finished product line: a governed set of domains and applications that each name a single company role and ask what that role looks like as one person plus AI. Two of them are live applications. The rest is staked ground: domains and landing pages that exist to find which role-shaped problem pulls interest before anything gets built. The page labels which is which, every time.",
  summary:
    "A governed family of role-shaped domains for one-person businesses: two live applications, the rest deliberately staked ground.",
  datePublished: "2026-08-11",
  dateModified: "2026-12-26",
  entities: ["person:james", "org:utlyze"],
  stack: ["Next.js", "Vercel", "Shared component library (ofone-ui)"],
  timeframe: { start: "2025-06" },
  anonymized: false,
  footFacts: [{ label: "Live apps vs staked ground — labelled" }],
  liveUrls: [
    { url: "https://businessofone.ai", checkedAt: "2026-08-11", status: 200 },
    { url: "https://financeofone.com", checkedAt: "2026-08-11", status: 200 },
    { url: "https://vcofone.ai", checkedAt: "2026-08-11", status: 200 },
  ],
  deltas: [
    {
      metric: "Median minutes to save the batch results",
      before: "63.8",
      after: "26.0",
      method: "All nine groups of two or more sites that ran together on both sides of the change. Earliest site start to the first save for the group. Includes failed attempts and related sites sharing the same process. The topics and other parts of the job changed too.",
      timeframe: "September 24 through December 26, 2026",
    },
    {
      metric: "Published by the first save for those groups",
      before: "20 of 21",
      after: "21 of 21",
      method: "Same nine pairs of groups. One job per site and date. A success needed a recorded build, a live check and a publication commit.",
      timeframe: "September 24 through December 26, 2026",
    },
  ],
  proof: [
    {
      label: "Match the same sites, or match the same weekdays",
      url: "https://www.utlyze.com/labs/publishing#sites",
      method: "Daily records for Of One and related sites. Includes incomplete jobs and the pairs where the later batch took longer.",
      capturedAt: "2026-12-26",
    },
    {
      label: "Daily counts, timing and recount script",
      url: "https://github.com/h3ro-dev/utlyze-labs-notes/tree/main/data/2026-12-26-publishing",
      method: "Recount all 94 dates, the first and final results, and the dates that lack a comparable time.",
      capturedAt: "2026-12-26",
    },
    {
      label: "Live application — financeofone.com",
      url: "https://financeofone.com",
      method: "HTTP GET, returned 200.",
      capturedAt: "2026-08-11",
    },
    {
      label: "Live application — vcofone.ai",
      url: "https://vcofone.ai",
      method: "HTTP GET, returned 200. Note: vcofone.com resolves but serves nothing; the live domain is the .ai.",
      capturedAt: "2026-08-11",
    },
    {
      label: "Landing page — businessofone.ai",
      url: "https://businessofone.ai",
      method: "HTTP GET, returned 200.",
      capturedAt: "2026-08-11",
    },
  ],
  og: {
    image: "/og/work.png",
    imageAlt: "James Brady — case study: the Of One family, a thesis in progress",
  },
  // Its pending gaps, as a reader sees them: one third-person note each, in gap order.
  publicNotes: [
    "No verdict is published yet on which of these draws real interest, or which will be dropped.",
    "The full list of working applications is not confirmed yet; the two named above are the ones checked.",
  ],
  body: `> **Read this first.** This entry is a thesis being tested, not a finished product line. Most of what is described below is staked ground: a registered domain and a landing page, nothing more. A small number are real, working applications. The page labels which is which, every time. Ideation repositories are not counted as products.

## The problem

Software for a one-person business is usually shrunken software for a big company. The work a solo operator actually has to do is different in kind, not just in size. One person is the CEO, the finance function, the legal review, and the marketing department in the same afternoon. The thesis is that each of those jobs deserves its own tool, built for one person, rather than a seat in a suite built for fifty.

## What I built

A governed family of domains and applications under the "of One" idea. Each one names a single company role and asks what that role looks like when the whole department is one person plus AI.

Two things are true at once, and the page says both.

First, the real ones. \`financeofone.com\` and \`vcofone.ai\` are live applications, not brochures. They are the ones worth judging.

Second, the staked ground. The rest of the family is domains and landing pages. They exist to test which role-shaped problem pulls the most interest before anything gets built. That is a legitimate way to find demand. It is not the same as shipping a product, and calling it shipping would be a lie.

## How it works in plain words

The family runs on one rule: a domain does not become a product until someone shows up wanting it. Landing pages carry the promise. Traffic and signups say which promise is real. Only then does a build start. That order is deliberate, and it is why the count of domains is much larger than the count of applications.

Shared UI components live in one place, \`ofone-ui\`, so a build that graduates does not start from an empty folder.

## Our third site waited 69 minutes

One thing I can measure is what it took to publish a story. Our Of One journals and some related sites share a publishing job. We used to finish one site before we started the next.

On November 12 the third site waited 69 minutes for the first two. It didn’t need anything from either one. We let each site start its own work. The next time those three ran together, all three had started within 37 milliseconds.

Both days produced three live posts. The run took 101.3 minutes the first time and 39 minutes the next, measured from the first start to the save that recorded the results. It ran while we did other work.

We found nine groups of sites that ran together on both sides of the change. All nine finished sooner. Eight got every post through both times. In those eight pairs, median time fell from 58.5 to 26.8 minutes. Topics, retries and the way we handled rejected drafts also changed.

[Compare every group and try matching by weekday instead.](https://www.utlyze.com/labs/publishing#sites) The records tell me what happened to the publishing job. I still need traffic and signups to decide which products to keep.

## What this page will not print

The family-wide counts of governed domains and live landing pages are not shown here. They come from a checked domain list that has to be re-checked at build with a date on it, and that check is not wired up yet. A count with no date is exactly the kind of number this site exists to avoid.

[JAMES: give the honest verdict line for this page. Which of these is getting real traffic, and what have you decided to kill? A thesis page with no result is just a list of domains. One sentence about what you learned makes it a case study.]

[JAMES: confirm the exact set of "real applications". The inventory says 2 to 4. Name them.]

## Stack

Mostly Next.js on Vercel for the landing pages. Shared component library \`ofone-ui\`. Domain and provider mapping tracked in a per-family audit document.`,
};
