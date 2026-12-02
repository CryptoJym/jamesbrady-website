import type { Metadata } from "next";
import Link from "next/link";

import { Fig } from "@/components/fg/Fig";
import { JsonLd } from "@/components/site/instruments";
import { STATUS_WORD, built, builtDate, countStatus, outcomes } from "@/content/built";
import snapshot from "@/content/history/history.snapshot.json";
import { threads } from "@/content/history/threads";
import { now as nowEntry } from "@/lib/content";
import { nowGraph, serializeGraph } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  path: "/now",
  title: "Now",
  description:
    "What I am actively building right now at Utlyze, New Reward, and across my local agent fleet, paired with live computed counts from the public record.",
  og: { image: "/og/fulgurite.jpg", imageAlt: "A fulgurite grown from James Brady's public record" },
});

const S = snapshot;
const today = S.generatedAt.slice(0, 10);
const day = (d: string) => Math.floor(Date.parse(d + "T00:00:00Z") / 864e5);
const within = (d: string, n: number) => day(today) - day(d) < n;
const METHOD = `GitHub, public data only, read ${today}.`;
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const fmt = (d: string) => {
  const [y, m, dd] = d.split("-").map(Number);
  return `${dd} ${months[m - 1]} ${y}`;
};

const byName = new Map(S.repos.map((r) => [r.name.toLowerCase(), r]));
const activeThreads = threads
  .map((t) => {
    const reps = t.repos.map((n) => byName.get(n.toLowerCase())).filter((r): r is NonNullable<typeof r> => !!r);
    const merges = reps.flatMap((r) => r.merges);
    const last = [...merges].sort().at(-1) ?? null;
    return { t, total: merges.length, recent: merges.filter((d) => within(d, 90)).length, last };
  })
  .filter((x) => x.t.status === "active" && (x.recent > 0 || x.total > 0))
  .sort((a, b) => b.recent - a.recent || b.total - a.total);

const releases = Object.entries(S.releases)
  .map(([name, rs]) => ({
    name,
    latest: [...rs].sort((a, b) => b.date.localeCompare(a.date))[0],
    total: rs.length,
  }))
  .filter((x) => x.latest);

const lineAge = Math.max(0, day(today) - day(nowEntry.updated));
const liveToday = countStatus("live");

const recentResults = [...outcomes]
  .filter((o) => o.date && o.figure)
  .sort((a, b) => b.date!.localeCompare(a.date!))
  .slice(0, 4);

export default function NowPage() {
  return (
    <main id="main" tabIndex={-1} className="fg-page">
      <JsonLd json={serializeGraph(nowGraph(nowEntry.updated))} />
      <header className="fg-page__head">
        <p className="fg-eyebrow">The tip · updated {fmt(nowEntry.updated)}</p>
        <h1 className="fg-h1">What I’m working on now.</h1>
        <p className="fg-p">{nowEntry.answerCapsule}</p>
      </header>

      <section style={{ marginTop: 48 }} aria-labelledby="current-focus">
        <h2 className="fg-h2" id="current-focus">Current focus</h2>
        <div className="fg-p" style={{ marginTop: 18, display: "grid", gap: 14 }}>
          {nowEntry.body.split(/\n\n+/).map((para, i) => (
            <p key={i} style={{ margin: 0 }}>{para}</p>
          ))}
        </div>
        <p className="fg-attrib">
          Hand-edited on {fmt(nowEntry.updated)} · {lineAge === 0 ? "updated today" : `${lineAge} days ago`}
        </p>
      </section>

      <section style={{ marginTop: 64 }} aria-labelledby="pace">
        <h2 className="fg-h2" id="pace">The live record</h2>
        <div className="fg-tip__grid">
          <div className="fg-tip__cell">
            <span className="fg-tip__n">
              <Fig live n={S.totals.mergedPublicAll} m={`Total merged public pull requests authored by my GitHub account as of ${today}. ${METHOD}`} />
            </span>
            <span className="fg-tip__k">merged public pull requests</span>
          </div>
          <div className="fg-tip__cell">
            <span className="fg-tip__n">
              <Fig live n={liveToday} m={`Live pieces of work counted from content/built (${liveToday} of ${built.length}).`} />
            </span>
            <span className="fg-tip__k">tracked builds live today</span>
          </div>
          <div className="fg-tip__cell">
            <span className="fg-tip__n">
              <Fig live n={S.totals.publicRepos} m={`Public repositories under my two GitHub accounts as of ${today}. ${METHOD}`} />
            </span>
            <span className="fg-tip__k">public repositories on record</span>
          </div>
        </div>
      </section>

      {recentResults.length > 0 && (
        <section style={{ marginTop: 64 }} aria-labelledby="recent-results">
          <h2 className="fg-h2" id="recent-results">Recent verified results</h2>
          <ul className="fg-p" style={{ listStyle: "none", padding: 0, margin: "18px 0 0", display: "grid", gap: 12, maxWidth: "none" }}>
            {recentResults.map((o, i) => (
              <li key={i} style={{ display: "grid", gridTemplateColumns: "minmax(0, 118px) minmax(0, 1fr)", gap: "4px 18px" }}>
                <span className="fg-rec fg-muted" style={{ fontSize: 13 }}>{builtDate(o.date!)}</span>
                <span>
                  <b>{o.item.name}:</b>{" "}
                  <Fig n={`${o.figure!.n}${o.figure!.unit ?? ""}`} m={o.figure!.method} live /> {o.text}{" "}
                  <span className="fg-rec" style={{ fontSize: 12, color: "var(--sand)" }}>
                    · {STATUS_WORD[o.item.status]}
                  </span>
                </span>
              </li>
            ))}
          </ul>
          <p className="fg-attrib" style={{ marginTop: 18 }}>
            Read from this repository’s typed record. <Link href="/work">See all tracked work →</Link>
          </p>
        </section>
      )}

      <section style={{ marginTop: 64 }} aria-labelledby="threads">
        <h2 className="fg-h2" id="threads">Active public threads</h2>
        <div className="fg-era__labels" style={{ marginTop: 18 }}>
          {activeThreads.map(({ t, total, last }) => (
            <div key={t.id} className="fg-label">
              <span className="fg-label__row"><span className="fg-label__name">{t.name}</span></span>
              <span className="fg-label__row">{t.note}</span>
              <span className="fg-label__row fg-label__state--active">
                {total} merged changes{last ? ` · latest ${fmt(last)}` : ""}
              </span>
              {t.work && (
                <span className="fg-label__row">
                  <Link href={`/work/${t.work}`}>Read the case study →</Link>
                </span>
              )}
            </div>
          ))}
        </div>
      </section>

      <section style={{ marginTop: 64 }} aria-labelledby="releases">
        <h2 className="fg-h2" id="releases">Latest public releases</h2>
        <ul className="fg-p" style={{ listStyle: "none", padding: 0, margin: "18px 0 0", display: "grid", gap: 8, fontFamily: "var(--f-rec)", fontSize: 14 }}>
          {releases.map((r) => (
            <li key={r.name}>
              <a href={`https://github.com/${r.name}/releases`}>{r.name}</a> {r.latest!.tag}{" "}
              <span className="fg-muted">· {fmt(r.latest!.date)} · {r.total} releases total</span>
            </li>
          ))}
        </ul>
        <p className="fg-attrib" style={{ marginTop: 22 }}>
          {METHOD} Private client repositories and direct-to-main production deployments are not counted in GitHub PR totals.
        </p>
      </section>
    </main>
  );
}
