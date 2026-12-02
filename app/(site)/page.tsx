import type { Metadata } from "next";
import Link from "next/link";

import { Fig, Label } from "@/components/fg/Fig";
import { JsonLd } from "@/components/site/instruments";
import EraWindow from "@/components/fg/EraWindow";
import HomeStage from "@/components/fg/HomeStage";
import { FLEET_NOTES, STATUS_METHOD, built, builtById, builtDate, countStatus, latestClientResult, mentionedOnly, outcomes } from "@/content/built";
import snapshot from "@/content/history/history.snapshot.json";
import { X_BIO } from "@/content/words/public";
import { heroQuote, quoteById, type Quote } from "@/lib/words";
import { homeGraph, serializeGraph } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo/metadata";
import type { ERAS } from "@/lib/specimen/eras";

export const metadata: Metadata = pageMetadata({
  path: "/",
  title: "James Brady",
  description:
    "I walk into messy real-world operations, ask the first-principles questions nobody else asks, and turn them into live AI systems that produce measurable revenue. Co-founder of Utlyze and New Reward in Lehi, Utah.",
  og: { image: "/og/fulgurite.jpg", imageAlt: "An interactive 3D fulgurite grown from what James Brady built" },
});

type Snap = typeof snapshot & { createdPerMonth: Record<string, number> };
const S = snapshot as Snap;
const METHOD = "GitHub, public data only, read " + S.generatedAt.slice(0, 10) + ".";
const day = (d: string) => Math.floor(Date.parse(d + "T00:00:00Z") / 864e5);
const now = S.generatedAt.slice(0, 10);
const repo = (n: string) => S.repos.find((r) => r.name.toLowerCase() === n.toLowerCase());
/** Catalogue number: the repository's place in the public record, oldest first. */
const cat = (n: string) => "JB-" + String(S.repos.findIndex((r) => r.name.toLowerCase() === n.toLowerCase()) + 1).padStart(3, "0");
const createdOn = (d: string) => S.repos.filter((r) => r.created === d).length;
const sprayRepos = Object.entries(S.createdPerMonth).filter(([m]) => m >= "2025-05" && m <= "2025-09").reduce((s, [, v]) => s + v, 0);
const plim = repo("CryptoJym/plimsoll")!;
const plimReleases = [...(S.releases["CryptoJym/plimsoll"] ?? [])].sort((a, b) => a.date.localeCompare(b.date));
const plimSpan = plimReleases.length ? day(plimReleases[plimReleases.length - 1].date) - day(plimReleases[0].date) : 0;
const eegtReleases = (S.releases["h3ro-dev/eegt"] ?? []).length;
const borg = repo("h3ro-dev/borg");
const latest = plimReleases[plimReleases.length - 1];

// Computed directly from content/built and the live public-record snapshot.
const water = builtById("water-filtration-texting");
const [waterBack, waterBought] = water.outcomes!;
const setups = builtById("utlyze-ai-setups-for-businesses");
const liveToday = countStatus("live");
const LIVE_METHOD = `Pieces of work on this site's /work page whose status is live: ${liveToday} of ${built.length}. ${STATUS_METHOD}`;
const lastResult = latestClientResult(now);

const said = ["q0", "q18", "q16"].map(quoteById).filter((q): q is Quote => !!q);
const said1 = (id: string) => quoteById(id);

export default function Home() {
  return (
    <main id="main" tabIndex={-1} className="fg-home">
      <JsonLd json={serializeGraph(homeGraph())} />
      <aside className="fg-stage" aria-label="Interactive 3D fulgurite grown from James Brady's real work record. Drag to orbit or hover any branch to inspect it.">
        <HomeStage />
      </aside>

      <section className="fg-surface" aria-labelledby="hero">
        <h1 className="fg-hero-title" id="hero">
          I build AI systems that produce real revenue and show their work.
        </h1>
        <p className="fg-lede">
          I walk into messy real-world operations, ask the hard first-principles questions nobody else asks, and turn
          them into <b>live AI systems</b> with a small team and a multi-Mac fleet of AI agents.
        </p>
        <p className="fg-hero-meta">
          James Brady · Lehi, Utah · Co-founder of Utlyze and New Reward
        </p>

        <ul className="fg-proofs" aria-label="Selected verified outcomes">
          <li className="fg-proof">
            <p className="fg-proof__k">Water filtration · <span className="fg-proof__live">live</span></p>
            <p className="fg-proof__t">
              <span className="fg-proof__n">
                <Fig k="water-back" n={waterBack.figure!.n} m={waterBack.figure!.method} />
              </span>{" "}
              {waterBack.text} Conversion within 90 days jumped from 2.3% to{" "}
              <Fig k="water-bought" n={`${waterBought.figure!.n}${waterBought.figure!.unit}`} m={waterBought.figure!.method} />.
            </p>
          </li>
          <li className="fg-proof">
            <p className="fg-proof__k">Operating businesses · shipped</p>
            <p className="fg-proof__t">
              <span className="fg-proof__n">
                <Fig k="setups" n={setups.outcomes!.length} m="Counted from this site's record of the work (content/built): a construction company, a glass company and a real-estate group, 21 August to 2 September 2026." />
              </span>{" "}
              firms equipped with hands-on AI setups aimed straight at their real bottleneck: construction, glass, and real estate.
            </p>
          </li>
          <li className="fg-proof">
            <p className="fg-proof__k">Utah university · <span className="fg-proof__live">live</span></p>
            <p className="fg-proof__t">
              <span className="fg-proof__n fg-rec">Since 2024</span> teaching AI in the classroom and serving on the
              software-engineering advisory board.
            </p>
          </li>
          <li className="fg-proof">
            <p className="fg-proof__k">Agent fleet · <span className="fg-proof__live">live</span></p>
            <p className="fg-proof__t">
              <span className="fg-proof__n"><Fig k="fleet-peak" n={102} m={FLEET_NOTES} /></span> AI agents running in parallel at peak
              (22 to 27 August 2026), merging <Fig n={147} m={FLEET_NOTES} /> verified changes in one week.
            </p>
          </li>
        </ul>

        <nav className="fg-cta-row" aria-label="Where next">
          <Link className="fg-cta--primary" href="/work-with-me">
            Work with me →
          </Link>
          <a href="#descent">Explore the 3D record ↓</a>
        </nav>
      </section>

      <section className="fg-what" aria-labelledby="what">
        <h2 className="fg-h2" id="what">The glass beside you is my real work record.</h2>
        <p className="fg-p" style={{ marginTop: 18 }}>
          When lightning hits sand, the flash is gone in a millisecond. What stays behind is a fulgurite: glass fused
          along the exact path the charge took. Drag the 3D sculpture beside this text to spin it, trigger a live
          strike, or hover any branch to inspect what it built.
        </p>
        <p className="fg-p">
          Every fork grows from real data: my public GitHub record, private company and client systems, open-source
          tools, and classes I teach. Nothing here was hand-drawn.
        </p>

        <figure className="fg-pivot-quote">
          <blockquote className="fg-voice">
            <q>{heroQuote.text}</q>
          </blockquote>
          <figcaption className="fg-attrib">
            {heroQuote.url ? <a href={heroQuote.url}>{heroQuote.context}</a> : heroQuote.context},{" "}
            {fmt(heroQuote.date)} · which is why I build systems that verify every change before it ships.
          </figcaption>
        </figure>

        <div className="fg-key" aria-label="How to read the 3D fulgurite">
          <span><b>Depth is time.</b> The surface is 2023, my first public AI work; the glowing tip is {fmt(now)}.</span>
          <span><b>Each fork is a project,</b> leaving the trunk on the day it began: a repo, a client system, a company, or a class.</span>
          <span><b>Clear glass is live or shipped.</b> <Fig k="live-key" n={liveToday} m={LIVE_METHOD} /> of the tracked builds on this site are live today.</span>
          <span><b>Small glass beads are merged changes.</b> <Fig k="merged-all" n={S.totals.mergedPublicAll} m={`Pull requests authored by my GitHub account and merged, in public repositories. ${METHOD}`} /> public merges.</span>
          <span><b>Large glowing beads are outcomes:</b> client results or groups taught. <Fig k="outcomes" n={outcomes.length} m="Outcomes listed in this site's content (content/built), one bead each." /> verified beads.</span>
          <span><b>Frosted glass is private work.</b> You can see the shape exists without exposing client internals.</span>
          <span><b>A clean break is work I cut.</b> Killing dead experiments fast keeps the main channel clear.</span>
          <span><b>Molten amber is active heat.</b> Live channels and the growing tip stay warm in real time.</span>
        </div>
      </section>

      <div id="descent" style={{ gridColumn: 1 }}>
        <Era era="2023-2024" depth="2023 to 2024" title="Learning AI in public, and teaching it." thread="teaching">
          <p className="fg-p">
            In 2023 I started giving away everything I was learning: free guides on LinkedIn, including{" "}
            <Thread id="teaching">a library of 50 problem-solving techniques</Thread> with prompts, plus workflows pairing
            language models with Zapier for small businesses while keeping a human in the verification loop. Starting in
            October 2023 I served as CTO of <Thread id="studio">Argux Labs</Thread>, a three-partner AI build firm that
            shipped a sales-training platform for a roofing company and was featured in Zapier’s launch press release.
          </p>
          <p className="fg-p">
            In 2024 I hosted <Thread id="teaching">my own interview podcast</Thread>: eleven recorded conversations and two
            solo teaching episodes. In November 2024 I began teaching AI at a Utah university, where I still teach and
            sit on the software-engineering advisory board.
          </p>
          <Said q={said1("pod-2024-07-31")} />
          <p className="fg-era__also">Also from those years: {listOf(mentionedOnly.map((m) => m.text))}.</p>
        </Era>

        <Era era="2025" depth="2025" title="Co-founding Utlyze and New Reward." thread="studio">
          <p className="fg-p">
            In April 2025 I co-founded <Thread id="studio">Utlyze</Thread>, an AI studio that builds custom operating
            systems for real businesses. That spring my public record exploded:{" "}
            <Fig n={sprayRepos} m={`Public repositories created from May to September 2025. ${METHOD}`} /> repositories in
            five months, led by the <Thread id="connectors">connectors</Thread> that let AI assistants operate real
            business apps. On 5 June,{" "}
            <Fig n={createdOn("2025-06-05")} m={`Repositories created on 2025-06-05. ${METHOD}`} /> “of one” projects in
            one day launched <Thread id="of-one">the Of One network</Thread>, now 20 live sites sharing one template.
          </p>
          <p className="fg-p">
            In July my team and I built an in-office studio by hand. In September I co-founded{" "}
            <Thread id="found">New Reward</Thread>, an agency focused on measuring and winning business visibility across
            Google and AI answer engines.
          </p>
          <Said q={said1("x-2025-08-01")} />
          <p className="fg-era__cut">
            On 13 September I spun up <Fig n={createdOn("2025-09-13")} m={`Repositories created on 2025-09-13. ${METHOD}`} />{" "}
            landing pages in a single day and abandoned them within two weeks. Ideas are not products. Those are the
            short bare twigs near the upper trunk.
          </p>
        </Era>

        <Era era="2025-10-2026-03" depth="October 2025 to March 2026" title="The first live client systems." thread="clients">
          <p className="fg-p">
            In October 2025 my <Thread id="fleet">agent fleet</Thread> began: local Macs running Claude, Codex, and Grok
            agents coordinated by a lead agent writing tight specs. That same month I started building a{" "}
            <Thread id="clients">reminder-texting reactivation system for a water-filtration company</Thread>, driven
            directly by its own invoicing data. Utlyze’s published case study measured{" "}
            <Fig n={waterBack.figure!.n} m={waterBack.figure!.method} /> {waterBack.text} And{" "}
            <Fig n={`${waterBought.figure!.n}${waterBought.figure!.unit}`} m={waterBought.figure!.method} />{" "}
            {waterBought.text}
          </p>
          <p className="fg-p">
            In November my teammates and I began building New Reward’s private <Thread id="found">platform</Thread> (shown
            as frosted glass on the sculpture). Early 2026 brought live client systems for a{" "}
            <Thread id="clients">concrete contractor</Thread>, a roofing company, and a detox and recovery center with
            measured gains across search positions, clicks, and reviews.
          </p>
          <p className="fg-p">
            I kept teaching in public through <Thread id="teaching">YouTube tutorials</Thread>, X answers, and three
            archived <Thread id="teaching">teaching volumes</Thread>, while crystallizing my core verification rule for
            non-coding builders: if you cannot prove it where it runs, it does not exist.
          </p>
          <Said q={said1("video-2026-02-14")} />
          <p className="fg-era__cut">
            From January I tested a string of multi-agent orchestrators for one to three months each, then cut them.
            Every dead end taught me hard gates, clean lane ownership, and radical simplicity.
          </p>
        </Era>

        <Era era="2026-04-2026-07" depth="April to July 2026" title="Deeper systems and open tools." thread="plimsoll">
          <p className="fg-p">
            Client builds accelerated across real industries: a lead-generating site for an{" "}
            <Thread id="outside">HVAC company</Thread>, a full site, visibility portal, records system, and team AI
            training for a <Thread id="clients">dog-breeding and kennel business</Thread>, plus builds in equipment
            finance, clean-energy tax credits, dental marketing, and IV-therapy compliance.
          </p>
          <p className="fg-p">
            <Thread id="of-one">OfOne</Thread> (my Ask, Map, Move decision framework) shipped in May.{" "}
            <Thread id="plimsoll">Plimsoll</Thread> launched on 10 June and became the thickest public branch on the
            sculpture with <Fig n={plim.merges.length} m={`Merged pull requests in CryptoJym/plimsoll. ${METHOD}`} />{" "}
            merged changes. June also shipped New Reward’s <Thread id="found">12-axis AI-visibility scan</Thread>, and
            July birthed the shared agent memory layer that became <Thread id="fleet">BORG</Thread>.
          </p>
          <p className="fg-p">
            I also forked and hardened <Thread id="methods">Dan McInerney’s Architect Loop</Thread>. Credit belongs to
            Dan for the design, and one of my fixes merged upstream into his repository.
          </p>
          <div className="fg-era__labels">
            <Label no={cat("CryptoJym/plimsoll")} name="Plimsoll" href="/work/plimsoll" rows={["A free meter for what AI coding helpers cost, matched to real merged work.", { text: "github.com/CryptoJym/plimsoll", href: "https://github.com/CryptoJym/plimsoll" }, `since ${fmt(plim.created)}`]} state={{ text: "active", kind: "active" }} />
            <Label no={cat("CryptoJym/ofone-skillchain")} name="OfOne" href="/work/ofone" rows={["A method for hard decisions: Ask, Map, Move.", { text: "github.com/CryptoJym/ofone-skillchain", href: "https://github.com/CryptoJym/ofone-skillchain" }]} state={{ text: "active", kind: "active" }} />
          </div>
          <p className="fg-era__cut">
            Plimsoll’s first version captured almost nothing, so I rebuilt it from scratch. Two client engagements also
            closed cleanly that summer, with the HVAC client leaving with full ownership of its code, hosting, and
            migration guide.
          </p>
        </Era>

        <Era era="2026-08" depth="August 2026" title="The fleet runs at full scale." thread="fleet">
          <p className="fg-p">
            During the week of 22 to 27 August, my agents merged <Fig n={147} m={FLEET_NOTES} /> changes across six
            repositories, peaking at <Fig n={102} m={FLEET_NOTES} /> parallel agents. <Thread id="fleet">BORG</Thread>,
            our shared local-Mac agent memory system, went open source on 29 August.
          </p>
          <p className="fg-p">
            Between 21 August and 2 September I shipped <Thread id="clients">hands-on AI setups</Thread> for a
            construction company, a glass company, and a real-estate group, each built directly around the owner’s real
            operating bottleneck.
          </p>
          {borg && (
            <div className="fg-era__labels">
              <Label no={cat("h3ro-dev/borg")} name="BORG" rows={["Shared memory for a fleet of AI agents, running on your own Macs.", { text: "github.com/h3ro-dev/borg", href: "https://github.com/h3ro-dev/borg" }, `${borg.merges.length} merged changes`]} state={{ text: "active", kind: "active" }} />
            </div>
          )}
          <p className="fg-era__cut">
            On one of those August days, <Fig n="1,705" m={FLEET_NOTES} /> agent runs produced exactly one merged change.
            That day forged a permanent law in my operation: merged and verified live, or it does not exist.
          </p>
        </Era>

        <Era era="2026-09" depth="September to December 2026" title="Verified proof, real clients, and live 3D systems." thread="studio">
          <p className="fg-p">
            In September Utlyze launched <Thread id="studio">the Advisor</Thread> on its homepage to map real AI leverage
            inside a visitor’s business. I published a <Thread id="teaching">local-AI guide for a public university</Thread>,
            installed a private AI system directly onto a client owner’s Mac, ran an executive working session for a{" "}
            <Thread id="clients">law firm</Thread>, and signed an athletic-products brand by improving its existing
            platform instead of forcing a rip-and-replace.
          </p>
          <p className="fg-p">
            Plimsoll shipped <Fig n={plimReleases.length} m={`Releases of CryptoJym/plimsoll. ${METHOD}`} /> releases in{" "}
            <Fig n={plimSpan} m="Days from the first to the latest of those releases." /> days, while{" "}
            <Thread id="minds">EEGT</Thread>, my open notebook testing whether models detect patterns in brainwaves,
            reached <Fig n={eegtReleases} m={`Releases of h3ro-dev/eegt. ${METHOD}`} /> releases with every main result
            honestly marked inconclusive.
          </p>
          <p className="fg-p">
            Through autumn and into December 2026, work shifted deeper into production client operations at Utlyze,
            Next-generation marketing automation at New Reward, and interactive WebGL2 3D experiences including the live
            sculpture you are spinning right now.
          </p>
          <Said q={said1("x-2026-09-25")} />
        </Era>
      </div>

      <section className="fg-lessons" aria-labelledby="lessons" id="lessons-section">
        <p className="fg-eyebrow" id="lessons">What went wrong, and what I learned</p>
        <h2 className="fg-h2" style={{ marginTop: 12 }}>Not all of it turned to glass.</h2>
        <ul className="fg-lessons__list">
          <li>
            <b>Busy is not done.</b> On one August day the fleet executed <Fig n="1,705" m={FLEET_NOTES} /> agent runs and
            merged one change. Since then: verified live on main, or it never happened.
          </li>
          <li>
            <b>Tools tried and cut.</b> I ran a long sequence of multi-agent orchestrators for months at a time before
            deleting them in favor of simpler gates and direct ownership.
          </li>
          <li>
            <b>Honest adoption numbers.</b> Plimsoll’s first version missed almost everything and had to be rebuilt, and
            its primary real-world deployment is still my own fleet. The 20 Of One sites exist live, with traffic and
            lead proofs still being earned.
          </li>
          <li>
            <b>Clean endings.</b> Two early client engagements ended cleanly in mid-2026; when one concluded, the client
            left holding its full code, hosting, and migration playbook.
          </li>
          <li>
            <b>Unproven stays unproven.</b> Every main finding in my brainwave notebook (EEGT) remains inconclusive, and
            the notebook says so on its front page.
          </li>
        </ul>
        <div className="fg-said__list" style={{ marginTop: 34 }}>
          {["pod-2026-06-05", "pod-2026-07-27", "x-2025-09-17"].map((id) => (
            <Said key={id} q={said1(id)} />
          ))}
        </div>
      </section>

      <section className="fg-tip" aria-labelledby="tip">
        <p className="fg-eyebrow" id="tip">The tip · {fmt(now)}</p>
        <EraWindow id="tip" />
        <h2 className="fg-h2" style={{ marginTop: 12 }}>Still hot.</h2>
        <div className="fg-tip__grid fg-tip__grid--four">
          <div className="fg-tip__cell">
            <span className="fg-tip__n">
              <Fig k="tip-merges" n={S.totals.mergedPublicAll} live m={`Total merged public pull requests authored by my GitHub account, read ${now}. ${METHOD}`} />
            </span>
            <span className="fg-tip__k">merged public changes on record</span>
          </div>
          <div className="fg-tip__cell">
            <span className="fg-tip__n">
              <Fig k="tip-live" n={liveToday} live m={LIVE_METHOD} />
            </span>
            <span className="fg-tip__k">pieces of work live today</span>
          </div>
          <div className="fg-tip__cell">
            <span className="fg-tip__n">
              <Fig k="tip-outcomes" n={outcomes.length} live m="Verified outcomes listed in content/built, rendered as large glowing beads on the 3D sculpture." />
            </span>
            <span className="fg-tip__k">verified client & teaching outcomes</span>
          </div>
          {latest && (
            <div className="fg-tip__cell">
              <span className="fg-tip__n">
                <Fig k="tip-plimsoll" n={latest.tag} live m={`Latest public Plimsoll release, ${latest.date}. ${METHOD}`} />
              </span>
              <span className="fg-tip__k">latest Plimsoll release, {fmt(latest.date)}</span>
            </div>
          )}
        </div>
        {lastResult && (
          <p className="fg-tip__latest">
            <span className="fg-tip__when">Latest cleared client result · {builtDate(lastResult.date!)}</span>{" "}
            {lastResult.item.name}.{" "}
            {lastResult.figure ? (
              <>
                <Fig n={`${lastResult.figure.n}${lastResult.figure.unit ?? ""}`} m={lastResult.figure.method} />{" "}
              </>
            ) : null}
            {lastResult.text}
          </p>
        )}
        <p className="fg-attrib" id="tip-end">
          Public GitHub record read {fmt(now)}; live work tracked in this repo’s typed source.{" "}
          <Link href="/now">What I’m working on now →</Link>
        </p>
      </section>

      <section className="fg-said" aria-labelledby="said">
        <p className="fg-eyebrow" id="said">How I think</p>
        <h2 className="fg-h2" style={{ marginTop: 12 }}>In my own words.</h2>
        <div className="fg-said__list">
          {said.map((q) => (
            <Said key={q.id} q={q} />
          ))}
        </div>
        <p className="fg-attrib" style={{ marginTop: 26 }}><Link href="/words">Read more verbatim notes →</Link></p>
      </section>

      <section className="fg-doors" aria-labelledby="doors">
        <p className="fg-eyebrow" id="doors">Ways in</p>
        <h2 className="fg-h2" style={{ marginTop: 12 }}>{X_BIO.text}.</h2>
        <p className="fg-attrib"><a href={X_BIO.url}>my X bio</a></p>
        <div className="fg-doors__grid">
          <Link className="fg-door" href="/work-with-me">
            <h3>Work with me</h3>
            <p>Build custom AI systems with Utlyze, improve Google and AI visibility with New Reward, or run hiring background checks with Vuplicity.</p>
            <span className="fg-door__go">Ways to work together →</span>
          </Link>
          <a className="fg-door" href="https://github.com/h3ro-dev/borg">
            <h3>Use what I gave away</h3>
            <p>BORG, Plimsoll, the OfOne method, the EEGT notebook, and my connectors are open source. Install them, fork them, test them.</p>
            <span className="fg-door__go">Start with BORG →</span>
          </a>
          <Link className="fg-door" href="/lab">
            <h3>Explore the 3D lab</h3>
            <p>Spin the interactive 3D strange-attractor manifold, drag all six parameters in real time, and read the open theory behind it.</p>
            <span className="fg-door__go">Open the lab →</span>
          </Link>
          <Link className="fg-door" href="/contact">
            <h3>Write to me</h3>
            <p>Have a real operating bottleneck or want to build this way yourself? Send a note directly. I read every one.</p>
            <span className="fg-door__go">Contact →</span>
          </Link>
        </div>
      </section>
    </main>
  );
}

function Era({ era, depth, title, thread, children }: { era: EraId; depth: string; title: string; thread?: string; children: React.ReactNode }) {
  return (
    <section className="fg-era" style={{ paddingInline: "var(--gutter)" }} data-thread={thread} data-era={era}>
      <p className="fg-era__depth">Depth · {depth}</p>
      <EraWindow id={era} />
      <h2 className="fg-h2">{title}</h2>
      {children}
    </section>
  );
}

type EraId = (typeof ERAS)[number]["id"];

function Thread({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <span className="fg-thread" data-thread={id} tabIndex={0}>
      {children}
    </span>
  );
}

function Said({ q }: { q: Quote | null }) {
  if (!q) return null;
  return (
    <figure className="fg-era__said">
      <blockquote className="fg-voice"><q>{q.text}</q></blockquote>
      <figcaption className="fg-attrib">{q.url ? <a href={q.url}>{q.context}</a> : q.context}, {fmt(q.date)}</figcaption>
    </figure>
  );
}

function listOf(items: string[]) {
  return items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

function fmt(d: string) {
  const [y, m, dd] = d.split("-").map(Number);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${dd} ${months[m - 1]} ${y}`;
}
