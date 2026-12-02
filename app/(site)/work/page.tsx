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
              Teaching practical AI workflows in the classroom, advising the software-engineering program, and publishing
              local-AI guides so builders understand how to verify machine work before shipping.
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
            <h3 className="fga-flagship__title">BORG, Plimsoll, and OfOne</h3>
            <p className="fga-flagship__body">
              Open-source tools extracted directly from running a multi-Mac agent fleet (peaking at 102 parallel agents
              and 147 merged changes in one week): shared local memory, cost-per-merge metering, and decision methods.
            </p>
            <p className="fga-flagship__go">
              <Link href="/work/plimsoll">Read the Plimsoll case study →</Link>
            </p>
          </li>
        </ul>
      </section>

      <WorkExplorer groups={groups} totalCount={built.length} />

      <section className="fga-record" aria-labelledby="record">
        <h2 className="fg-h2" id="record">
          The public record, thread by thread.
        </h2>
        <p className="fg-p fg-muted fga-rest__lede">
          The same work as my public GitHub record shows it: one catalogue label for each repository with a story of its
          own, grouped by the thread it grew on, with every date, star count, and merge read directly from the snapshot.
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
