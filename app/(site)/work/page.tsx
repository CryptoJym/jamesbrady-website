import type { Metadata } from "next";
import Link from "next/link";

import { Fig } from "@/components/fg/Fig";
import { JsonLd, Provenance } from "@/components/fg/Reading";
import { TrayLabel, TrayMethod } from "@/components/fg/Tray";
import WorkExplorer from "@/components/fg/WorkExplorer";
import { FLEET_NOTES, KIND_LABEL, STATUS_METHOD, built, builtById, byKind, countStatus, type BuiltKind } from "@/content/built";
import { work } from "@/lib/content";
import { collectionGraph, serializeGraph } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo/metadata";
import { WORK_CAPSULE } from "@/lib/seo/routes";
import { RECORD_METHOD, mergesIn, restOfRecord, tray, type TrayGroup } from "@/lib/tray";

export const metadata: Metadata = pageMetadata({
  path: "/work",
  title: "Work",
  description:
    "What I built, shipped, and put into live production: client revenue systems named by industry, Utlyze and New Reward company builds, university teaching, open-source tools, and the public GitHub record.",
  og: { image: "/og/work.png", imageAlt: "James Brady — work index" },
});

const KINDS: { kind: BuiltKind; label: string; note: string }[] = [
  { kind: "clients", label: "Clients", note: "Named by industry only: what I built for each business, and what changed." },
  { kind: "companies", label: "Companies", note: "Utlyze, New Reward, Argux Labs, and the core systems they operate on." },
  { kind: "teaching", label: "Teaching", note: "University classes, advisory board work, podcast conversations, and mentoring young builders." },
  { kind: "tools", label: "Open tools", note: "Free, inspectable, open source: install them, fork them, test them yourself." },
  { kind: "fleet", label: "Agent fleet", note: "Shared memory, cost meters, and orchestration machinery for running many agents reliably." },
];

function ThreadCount({ group }: { group: TrayGroup }) {
  const { thread, repos } = group;
  if (!repos.length) {
    return thread.span ? (
      <>
        {thread.span.start} → {thread.span.end ?? "now"} · no repository; dated by {thread.span.source}
      </>
    ) : null;
  }
  const merges = mergesIn(repos);
  return (
    <>
      <Fig n={repos.length} m={`Public repositories in the thread "${thread.name}". ${RECORD_METHOD}`} /> public{" "}
      {repos.length === 1 ? "repository" : "repositories"} ·{" "}
      <Fig n={merges} m={`Pull requests authored by my GitHub account and merged in those repositories. ${RECORD_METHOD}`} />{" "}
      merged {merges === 1 ? "change" : "changes"}
    </>
  );
}

const STATUS_COUNT = `Counted over the ${built.length} pieces of work on this page (content/built). ${STATUS_METHOD}`;
const water = builtById("water-filtration-texting");
const [waterBack, waterBought] = water.outcomes!;
const setups = builtById("utlyze-ai-setups-for-businesses");

const recentTests = [
  {
    subject: "Of One and related sites",
    href: "/work/of-one-family",
    question: "Why did our third site wait 69 minutes?",
    number: "63.8 → 26.0",
    unit: "median minutes to record the results",
    method: "Same nine groups of sites, before and after we let them publish in parallel. Twenty of 21 posts went through on first save before the change, then 21 of 21.",
  },
  {
    subject: "Utlyze Lab Notes",
    href: "https://www.utlyze.com/labs/publishing#videos",
    question: "Which version of the episode did people find?",
    number: "15 of 16",
    unit: "edits with more views than the full episode",
    method: "One episode had 24 YouTube views. Its ten clips and six chapter edits had a median of 181 each. December 26 snapshot. Repeat viewers can count more than once.",
  },
  {
    subject: "Workgrade",
    href: "/work/workgrade",
    question: "Would you close the hotel shift?",
    number: "41 → 71",
    unit: "shifts closed out of 123",
    method: "Three fictional hotels. We added three missing changes to the handoff. Thirty-three attempts recovered and three regressed.",
  },
  {
    subject: "New Reward",
    href: "/work/visibility-platform#report-size",
    question: "What came with one score?",
    number: "4,801,102 → 836",
    unit: "bytes in the first reply",
    method: "One synthetic draft on a test server. The first reply omitted the screen capture and source contents. Reading both sources took 4,000,957 bytes across three replies. No load times measured.",
  },
  {
    subject: "File search",
    href: "https://www.utlyze.com/notes/when-search-loses",
    question: "When did the file index lose?",
    number: "23 of 288",
    unit: "searches won by a direct scan",
    method: "We ran each of 24 terms four times on three Macs. The file sets matched on every pair. Timings exclude the initial build.",
  },
  {
    subject: "Video production",
    href: "https://www.utlyze.com/labs/measured#endings",
    question: "Did we change a frame when we cut the music?",
    number: "0 → 36",
    unit: "quiet endings out of 36",
    method: "Matched 3.8-second windows after narration at a threshold of −60 dBFS. All 36 compressed video streams matched their originals.",
  },
  {
    subject: "Local AI",
    href: "https://www.utlyze.com/labs/measured#format",
    question: "Did the model need more training?",
    number: "9 → 51",
    unit: "valid formats out of 51",
    method: "Same model, adapter, server and questions. We changed the sampling setting. The check measured response format only.",
  },
];

const groups = KINDS.map(({ kind, label, note }) => {
  const items = byKind(kind).sort((a, b) => a.rank - b.rank);
  return {
    kind,
    label: label || KIND_LABEL[kind],
    note,
    items,
    liveCount: countStatus("live", items),
  };
});

export default function WorkIndexPage() {
  return (
    <main id="main" tabIndex={-1} className="fg-page fga-page">
      <JsonLd
        json={serializeGraph(
          collectionGraph({
            path: "/work",
            name: "Work",
            description: WORK_CAPSULE,
            items: work.map((w) => ({ path: `/work/${w.slug}`, name: w.title })),
          }),
        )}
      />
      <header className="fg-page__head">
        <p className="fg-eyebrow">Work</p>
        <h1 className="fg-h1">What I built, and what it did.</h1>
        <p className="fg-p">{WORK_CAPSULE}</p>
        <p className="fg-attrib fga-method">
          <Fig n={built.length} m={STATUS_COUNT} /> tracked builds: <Fig n={countStatus("live")} m={STATUS_COUNT} live /> live,{" "}
          <Fig n={countStatus("shipped")} m={STATUS_COUNT} /> shipped, <Fig n={countStatus("retired")} m={STATUS_COUNT} /> retired,{" "}
          <Fig n={countStatus("unknown")} m={STATUS_COUNT} /> status unverified. {STATUS_METHOD}
        </p>
        <p className="fga-flagship__go"><a href="#recent">See what we tested at Utlyze →</a></p>
        <p className="fga-flagship__go"><a href="#talks">Choose a talk for your group →</a></p>
      </header>

      <section className="fga-flagships" aria-labelledby="flagships-heading">
        <h2 className="fg-h2" id="flagships-heading">
          Four flagship proofs.
        </h2>
        <ul className="fga-flagships__grid">
          <li className="fga-flagship">
            <p className="fga-flagship__k">
              Water filtration · <span className="fga-flagship__live">live</span>
            </p>
            <p className="fga-flagship__n">
              <Fig n={`${waterBought.figure!.n}${waterBought.figure!.unit}`} m={waterBought.figure!.method} live />
            </p>
            <h3 className="fga-flagship__title">Invoice-driven customer reactivation</h3>
            <p className="fga-flagship__body">
              Built directly from the company’s own invoicing history: <Fig n={waterBack.figure!.n} m={waterBack.figure!.method} />{" "}
              lapsed customers came back between January and September 2026 (against ~145 in a typical year), lifting
              90-day conversion from 2.3% to 10.6%.
            </p>
            <p className="fga-flagship__go">
              <Link href="/work-with-me/build-a-system">How Utlyze builds systems like this →</Link>
            </p>
          </li>
          <li className="fga-flagship">
            <p className="fga-flagship__k">Operating businesses · shipped</p>
            <p className="fga-flagship__n">
              <Fig
                n={setups.outcomes!.length}
                m="Counted from content/built: a construction company, a glass company, and a real-estate group, 21 August to 2 September 2026."
              />{" "}
              firms
            </p>
            <h3 className="fga-flagship__title">Hands-on AI setups aimed at real bottlenecks</h3>
            <p className="fga-flagship__body">
              Deployed inside real operating companies (construction, glass, and real estate) with training so each team
              runs and owns its own workflows once the build ships.
            </p>
            <p className="fga-flagship__go">
              <Link href="/work-with-me">See ways to work together →</Link>
            </p>
          </li>
          <li className="fga-flagship">
            <p className="fga-flagship__k">
              Utah university · <span className="fga-flagship__live">live</span>
            </p>
            <p className="fga-flagship__n">Since 2024</p>
            <h3 className="fga-flagship__title">Teaching AI &amp; software-engineering advisory board</h3>
            <p className="fga-flagship__body">
              I teach builders to check the work an AI hands back. Try five decisions about what an agent should
              remember, then look for the mistake both filters made.
            </p>
            <p className="fga-flagship__go">
              <a href="https://huggingface.co/spaces/Cryptojim/which-note">Choose five notes →</a>
            </p>
            <p className="fga-flagship__go">
              <a href="https://www.utlyze.com/labs/workshop#teach">Run the two exercises with your group →</a>
            </p>
            <p className="fga-flagship__go">
              <Link href="/learn">Browse archived teaching volumes →</Link>
            </p>
          </li>
          <li className="fga-flagship">
            <p className="fga-flagship__k">
              Open tools &amp; agent fleet · <span className="fga-flagship__live">live</span>
            </p>
            <p className="fga-flagship__n">
              <Fig n={102} m={FLEET_NOTES} live /> agents
            </p>
            <h3 className="fga-flagship__title">The Utlyze agent fleet</h3>
            <p className="fga-flagship__body">
              The day we hit that peak, one pull request reached a production branch. See where the work went,
              try the queue and <Link href="/work/plimsoll">check the cost of one merge</Link>.
            </p>
            <p className="fga-flagship__go">
              <Link href="/work/agent-fleet">See how the fleet works →</Link>
            </p>
          </li>
        </ul>
      </section>

      <section className="fga-flagships" aria-labelledby="recent">
        <h2 className="fg-h2" id="recent">What we tested at Utlyze.</h2>
        <ul className="fga-tests">
          {recentTests.map((test) => (
            <li key={test.href}>
              <div>
                <p className="fga-flagship__k">{test.subject}</p>
                <h3 className="fga-flagship__title"><Link href={test.href}>{test.question}</Link></h3>
              </div>
              <div>
                <p className="fga-test__result"><Fig n={test.number} m={test.method} /></p>
                <p className="fga-flagship__body">{test.unit}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="fga-flagship__go">
          <a href="https://www.utlyze.com/labs/publishing">Open the publishing records and all 17 videos →</a>
        </p>
        <p className="fga-flagship__go">
          <a href="https://www.utlyze.com/labs/measured">Browse the collection of 22 comparisons →</a>
        </p>
      </section>

      <section className="fga-flagships" aria-labelledby="talks">
        <h2 className="fg-h2" id="talks">Talks you can try.</h2>
        <p className="fg-p fg-muted fga-rest__lede">
          <Link href="/fieldwork" prefetch={false}>Browse 21 project stories and teaching exercises</Link> or pick a question for your group. I like to let people make a call before I show them what happened.
          <a href="/ask-the-room.html">Put four questions on screen</a>, including a listening test, or{" "}
          <a href="https://github.com/h3ro-dev/utlyze-labs-notes/releases/download/2026.12.26-measured/Utlyze-Labs-Ask-the-Room.zip">download the offline kit</a>.
          {" "}Here’s the <a href="/James-Brady-Talks.pdf">one-page guide for hosts</a>.
        </p>
        <ul className="fga-tests">
          <li>
            <div>
              <p className="fga-flagship__k">For builders</p>
              <h3 className="fga-flagship__title">
                <a href="https://huggingface.co/spaces/Cryptojim/which-note">Which note did the agent lose?</a>
              </h3>
            </div>
            <p className="fga-flagship__body">
              Decide which notes to pass on. Find the cases where a better filter threw away a useful note.{" "}
              <a href="https://www.utlyze.com/labs/workshop#teach">Print the exercise.</a>
            </p>
          </li>
          <li>
            <div>
              <p className="fga-flagship__k">For operators</p>
              <h3 className="fga-flagship__title">
                <a href="https://www.utlyze.com/labs/publishing#sites">Which publishing run would you keep?</a>
              </h3>
            </div>
            <p className="fga-flagship__body">
              Pick the fastest day. Then count how many posts actually went through. Try matching the same sites
              before and after the change.
            </p>
          </li>
          <li>
            <div>
              <p className="fga-flagship__k">For business owners</p>
              <h3 className="fga-flagship__title">
                <Link href="/work/workgrade">Would you close the hotel shift?</Link>
              </h3>
            </div>
            <p className="fga-flagship__body">
              The drawer balances. A guest changed rooms. Look at the next message in this fictional hotel
              and decide what you’d want the morning clerk to write down.
            </p>
          </li>
        </ul>
        <p className="fga-flagship__body">
          Watch us <a href="https://www.youtube.com/watch?v=wGzOu9PJ8bE">monitor agents in a city</a> or{" "}
          <a href="https://www.youtube.com/watch?v=0psWWiSrqWQ">walk through a video build</a> on Utlyze’s channel.
        </p>
        <p className="fga-flagship__go">
          <Link href="/contact">Tell me who’s in the room and what they’re working on →</Link>
        </p>
      </section>

      <WorkExplorer groups={groups} totalCount={built.length} />

      <section className="fga-record" aria-labelledby="record">
        <h2 className="fg-h2" id="record">
          The public record, thread by thread.
        </h2>
        <p className="fg-p fg-muted fga-rest__lede">
          The projects are grouped by how they grew. The GitHub snapshot supplies each repository’s dates, star count
          and merges. Workgrade links directly to the public study.
        </p>
        <p className="fg-attrib fga-method">
          <TrayMethod />
        </p>

        <div className="fga-tray">
          {tray.map((group) => (
            <section key={group.thread.id} className="fga-row" aria-labelledby={`t-${group.thread.id}`}>
              <div className="fga-row__side">
                <p className="fga-kick">thread · {group.thread.status}</p>
                <h3 className="fga-row__h" id={`t-${group.thread.id}`}>
                  {group.thread.name}
                </h3>
                <p className="fg-muted fga-row__note">{group.thread.note}</p>
                <p className="fga-row__rec">
                  <ThreadCount group={group} />
                </p>
                {group.thread.private?.length ? (
                  <p className="fga-row__rec fga-row__rec--private">
                    private: {group.thread.private.map((p) => p.label).join("; ")}
                  </p>
                ) : null}
              </div>
              <ul className="fga-labels">
                {group.specimens.map((s) => (
                  <li key={s.key}>
                    <TrayLabel s={s} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <section className="fga-rest" aria-labelledby="rest">
          <h2 className="fg-h2" id="rest">
            The rest of the record.
          </h2>
          <p className="fg-p fg-muted fga-rest__lede">
            The remaining threads in the public record, each counted from the exact same GitHub snapshot.
          </p>
          <ul className="fga-rest__list">
            {restOfRecord
              .filter((group) => group.repos.length || group.thread.span)
              .map((group) => (
                <li key={group.thread.id}>
                  <p className="fga-kick">thread · {group.thread.status}</p>
                  <h3>{group.thread.name}</h3>
                  <p className="fg-muted">
                    {group.thread.note}
                    {group.thread.id === "teaching" ? (
                      <>
                        {" "}
                        <Link href="/learn">The three volumes →</Link>
                      </>
                    ) : null}
                  </p>
                  <p className="fga-row__rec">
                    <ThreadCount group={group} />
                  </p>
                </li>
              ))}
          </ul>
        </section>
      </section>

      <Provenance
        source="The typed content source · content/built · content/history/threads.ts · content/history/history.snapshot.json"
        method="Flagships highlight cleared outcomes; the complete record filters by kind; every date and count is computed from the typed snapshot at build"
      />
    </main>
  );
}
