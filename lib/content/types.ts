// Content collection types — geo-seo-spec §1.
//
// One typed source feeds seven outputs: pages, JSON-LD, llms.txt,
// ai-manifest.json, sitemap.xml, feed.xml and the Ask-dock grounding pack.
// Adding an eighth consumer means importing this module, never re-typing data.
//
// TypeScript enforces required fields at compile time; lib/content/validate.ts
// enforces the rules the type system cannot express, and it THROWS — an invalid
// entry fails the build, it never warns.

import type { HelpType } from "@/lib/contact";

export type EntityRef = "person:james" | "org:utlyze" | "org:new-reward";

/**
 * A proof source. `method` is required — it is the METHOD line of the
 * provenance nameplate (design-system-spec §6.2). An entry with neither `url`
 * nor `artifact` fails validation: unlinkable proof is not proof.
 */
export type ProofSource = {
  label: string;
  url?: string;
  artifact?: string;
  method: string;
  capturedAt: string;
  redacted?: boolean;
};

export type OgMeta = {
  image: string;
  imageAlt: string;
  title?: string;
  description?: string;
};

/** Base fields — every entry, every collection. */
export type BaseEntry = {
  title: string;
  slug: string;
  answerCapsule: string;
  summary: string;
  datePublished: string;
  dateModified: string;
  entities: EntityRef[];
  proof: ProofSource[];
  og: OgMeta;
  noindex?: boolean;
  /** Markdown body. Renders as static HTML — chat is never the publishing destination. */
  body: string;
  /**
   * Third-person phrasings for the buyer render mode, one per `[JAMES: …]` gap
   * in `body`, in gap order.
   *
   * Presence of this field is what selects the render mode for the entry: an
   * entry that has it renders its gaps as statements of absence addressed to a
   * reader, an entry that does not renders the owner-facing question verbatim.
   * The mark itself is never edited or deleted either way, and the full
   * second-person register still renders on /now.
   */
  publicNotes?: string[];
};

export type WorkCategory =
  | "products"
  | "open-source"
  | "client-work"
  | "experiments";

/** Maps the content vocabulary onto the comp's `data-cat` filter tokens. */
export const CATEGORY_TOKEN: Record<WorkCategory, string> = {
  products: "prod",
  "open-source": "oss",
  "client-work": "client",
  experiments: "exp",
};

export const CATEGORY_LABEL: Record<WorkCategory, string> = {
  products: "Products",
  "open-source": "Open source",
  "client-work": "Client work",
  experiments: "Experiments",
};

export type RepoRef = {
  owner: string;
  name: string;
  public: boolean;
  /** Star count as observed. Sourced, dated, and summed at build — never typed into JSX. */
  stars?: number;
  /** ISO date the star count and last-push date were observed. */
  snapshotAt?: string;
  /** ISO date of the last push observed in the same snapshot. */
  lastPush?: string;
  license?: string;
};

export type Delta = {
  metric: string;
  before?: string;
  after?: string;
  range?: string;
  method: string;
  timeframe: string;
};

/**
 * The single number a proof slot may print, plus how it was derived.
 * `value` is a number so nothing can smuggle prose into value typography;
 * a slot with no derivable figure sets `placeholder: true` and the template
 * renders the labelled `.np__ph` treatment instead of a plausible numeral.
 */
export type ProofMetric = {
  value?: number;
  /** Pad to two digits in the comp's instrument style. */
  pad?: boolean;
  prefix?: string;
  unit: string;
  method: string;
  source: string;
  /** ISO date this system was last active. */
  lastActive?: string;
  goLabel: string;
  goHref: string;
  placeholder?: boolean;
  state: "active" | "live" | "paused" | "dormant";
};

/**
 * One fact on a work card's foot line.
 *
 * P0-1 (independent review, 2026-08-11): the foot line used to be a free-text
 * string that RE-TYPED computed data — "Python · 3 stars" alongside a
 * `repo.stars: 3` two lines below it, "7 domains · 28 questions" alongside the
 * capsule that states the same figures. A typed parallel copy of a computed
 * value is exactly what the site brief bans, and it drifts silently.
 *
 * So a foot fact is either:
 *   · a REFERENCE to a field the rest of the site already reads, resolved by
 *     the template at render time (`field`), or
 *   · a MEASURE that lives nowhere else, in which case the numeral is a
 *     `number`, the unit is a separate string, and `method` says where the
 *     figure came from — the same contract ProofMetric already carries, or
 *   · pure prose, in which case validation REJECTS any digit in it.
 *
 * There is no fourth shape. A numeral can only reach a card by being data.
 */
export type FootFact =
  /** Resolves to `repo.stars` from the dated snapshot. */
  | { field: "repo.stars" }
  /** Resolves to `stack[0]` — the same value JSON-LD uses as programmingLanguage. */
  | { field: "stack.primary" }
  /** Resolves to `repo.license`. */
  | { field: "repo.license" }
  /** Resolves to `anonymized`. */
  | { field: "anonymized" }
  /** A measured count with its unit and its method, held apart. */
  | { count: number; unit: string; method: string }
  /** Prose. Validation rejects digits — a number here has no method. */
  | { label: string };

export type WorkEntry = BaseEntry & {
  collection: "work";
  kicker: string;
  categories: WorkCategory[];
  stack: string[];
  timeframe: { start: string; end?: string };
  deltas: Delta[];
  /** For an external study with its own public record outside the history snapshot. */
  publicStudy?: { url: string; checkedAt: string };
  repo?: RepoRef;
  anonymized: boolean;
  clearance?: { clientName: string; grantedAt: string; scope: string };
  /** Card foot line, structured. See FootFact — never a hand-typed string. */
  footFacts: FootFact[];
  /** Present only on entries that earn a slot in the home proof bank. */
  proofMetric?: ProofMetric;
  /** Live URLs checked read-only, with the date of the check. */
  liveUrls?: { url: string; checkedAt: string; status: number }[];
};

/** Ruling (C), 2026-08-11: four rungs, with `paused` as an orthogonal flag. */
export type Maturity = "named" | "sketched" | "developed" | "live-demo";

export const MATURITY_ORDER: Maturity[] = [
  "named",
  "sketched",
  "developed",
  "live-demo",
];

export const MATURITY_LABEL: Record<Maturity, string> = {
  named: "Named only",
  sketched: "Sketched",
  developed: "Developed",
  "live-demo": "Live demo",
};

export type TheoryEntry = BaseEntry & {
  collection: "theories";
  /** The theory's own name; the H1 is the question. */
  name: string;
  maturity: Maturity;
  /** Orthogonal status flag — amber means paused, only ever paused. */
  paused: boolean;
  /** The falsifiable proposition → JSON-LD Claim. */
  claim: string;
  abstract: string;
  /** One line under the name in the index row. */
  what: string;
  artifactUrl?: string;
  artifactLabel?: string;
  history: { date: string; state: string; note: string }[];
  flagLabel: string;
};

export type LabEntry = BaseEntry & {
  collection: "lab";
  /** Absent → the loader forces noindex. Not left to author discipline. */
  explanationUrl?: string;
  state: "live" | "paused" | "dormant";
  stateWord: string;
};

export type LearnEntry = BaseEntry & {
  collection: "learn";
  archivedDate: string;
  volumeRoute: "/primer" | "/manuscript" | "/workshop";
  kicker: string;
};

export type NowEntry = BaseEntry & {
  collection: "now";
  updated: string;
};

/** Where a published price was read, and on what day: the method for every figure it covers. */
export type PriceSource = {
  label: string;
  url: string;
  capturedAt: string;
};

/**
 * What an offer says about money, and the only place a price may enter one.
 *
 * Each delivering company decides what it publishes, and its offer repeats exactly that and nothing more:
 *   · Utlyze publishes its prices, so the Build offer carries them word for word (`published`, below);
 *   · Vuplicity publishes its package prices on its own site, so its offer links there and copies none;
 *   · New Reward publishes no client price (James, 2026-09-27: "We don't publicly post our client price"),
 *     so its offer prints none in any form: no figure, no band and no "from".
 *
 * `statement` is one plain sentence. A numeral in it is a price, and a price needs a `source`.
 */
export type OfferPrice = {
  statement: string;
  source?: PriceSource;
};

/** One card as the delivering company prints it. */
export type OfferCard = {
  name: string;
  price: string;
  /** The line under the price. */
  terms: string;
  /** The card's first sentence. */
  value: string;
  /** The card's points, word for word. */
  points?: string[];
};

/**
 * A delivering company's own published offer, carried word for word: Utlyze's Consult and Build, from
 * content/offers/build-card.ts. The page frames it as the company's words and prints `sources` beside it,
 * which is the method for every figure inside it.
 */
export type PublishedOffer = {
  sources: PriceSource[];
  cards: OfferCard[];
  /** The card's link down to the levels. */
  levelsLink: string;
  /** Where to start, under the cards. */
  start: string;
  /** The pace note, word for word. */
  pace: string;
  levels: {
    heading: string;
    intro: string;
    items: { name: string; price: string; atOnce: string; adds: string }[];
    separately: { heading: string; body: string };
  };
  people: { heading: string; lines: string[] };
};

/**
 * An offer — what someone can actually hire, described in the words the buyer
 * would use rather than the words the builder would use.
 *
 * The five-persona audit found the site could prove competence and could not
 * be bought from: nothing on it said what an engagement is, who delivers it,
 * or roughly what it costs. This collection is that path, and it is a typed
 * collection rather than page prose for the same reason everything else here
 * is: the price statement, the delivering entity and the enquiry type each
 * have exactly one source, and the pages, the JSON-LD, llms.txt, the sitemap
 * and the Ask pack all read that one.
 */
export type OfferEntry = BaseEntry & {
  collection: "offers";
  kicker: string;
  /** The question-shaped heading the answer capsule sits directly under (§4.1). */
  capsuleQuestion: string;
  /** Which entity delivers the work, and where a buyer can go look at it. */
  deliveredBy: { name: string; url: string; role: string };
  /** Who the engagement is for, written as the reader would say it. */
  audience: string[];
  /** The named steps of an engagement, in order. */
  steps: { label: string; detail: string }[];
  /** What the client is left holding at the end. */
  deliverables: { label: string; detail: string }[];
  /**
   * What the page says about money. This replaced the budget bands on 2026-09-27: a band printed beside an
   * offer reads as that company's price, and New Reward publishes none.
   */
  price: OfferPrice;
  /** The delivering company's own published offer, word for word, where it publishes one. */
  published?: PublishedOffer;
  /** The enquiry type this page's call to action preselects on /contact. */
  inquiryType: HelpType;
  ctaLabel: string;
};

export type AnyEntry =
  | WorkEntry
  | TheoryEntry
  | LabEntry
  | LearnEntry
  | NowEntry
  | OfferEntry;
