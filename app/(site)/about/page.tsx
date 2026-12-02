import type { Metadata } from "next";
import Link from "next/link";

import { Fig } from "@/components/fg/Fig";
import { JsonLd } from "@/components/site/instruments";
import { FLEET_NOTES, builtById } from "@/content/built";
import snapshot from "@/content/history/history.snapshot.json";
import { SAME_AS } from "@/lib/schema/entities";
import { aboutGraph, serializeGraph } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo/metadata";
import { SITE } from "@/lib/seo/site";
import { hasPrivateWords, quoteById } from "@/lib/words";

export const metadata: Metadata = pageMetadata({
  path: "/about",
  title: "About",
  description:
    "Who I am, how Utlyze and New Reward operate, who builds with me, how work gets verified before it ships, and how this site was made.",
  og: { image: "/og/fulgurite.jpg", imageAlt: "James Brady, about" },
  type: "profile",
});

const FAQ = [
  {
    question: "If most of the code is written by AI agents running in parallel, what stops bad work from reaching a client?",
    answer:
      "A claim is not proof. An agent saying it finished is a report, not a result, so every finished piece gets verified where it actually runs, never trusted inside the chat that produced it.",
  },
  {
    question: "What does “done” mean here?",
    answer:
      "Work moves up a strict ladder: open, checks passing, audited sound, merged, deployed, verified live, and cleared for a client. Claiming a higher rung than the real state is treated as a defect.",
  },
  {
    question: "What happens when something cannot be measured?",
    answer: "The answer is “unknown”, and unknown is written down as unknown. Missing is never zero.",
  },
];

const S = snapshot;
const METHOD = `GitHub, public data only, read ${S.generatedAt.slice(0, 10)}.`;
const q = (id: string) => quoteById(id);
const team = builtById("growing-his-team");

export default function AboutPage() {
  const sand = q("q99");
  const credit = q("q8");
  return (
    <main id="main" tabIndex={-1} className="fg-page">
      <JsonLd json={serializeGraph(aboutGraph(FAQ))} />
      <header className="fg-page__head">
        <p className="fg-eyebrow">About</p>
        <h1 className="fg-h1">The direct version.</h1>
        <p className="fg-p">
          I build production AI systems with a small human team and a local fleet of AI agents
          {hasPrivateWords ? ", without writing code by hand: I define the architecture, interrogate the assumptions, and verify the live outcome" : ""}.
          I co-founded <b>Utlyze</b>, an AI systems studio, and <b>New Reward</b>, an AI-visibility agency. I teach AI
          at a Utah university and live in Lehi, Utah.
        </p>
      </header>

      <section className="fg-words__theme" style={{ marginTop: 64 }} aria-labelledby="background">
        <div>
          <h2 id="background">How I think and work</h2>
        </div>
        <div className="fg-p" style={{ display: "grid", gap: 14 }}>
          <p style={{ margin: 0 }}>
            Trained in physics and business (MBA) and self-taught as a systems builder, I work from first principles: ask
            why a bottleneck exists before automating anything, attack your own conclusions before trusting them, and
            hand real operating capability to ordinary teams.
          </p>
          <p style={{ margin: 0 }}>
            Teaching is not a side hobby for me. Watching the light turn on when someone realizes they can direct
            complex systems without waiting for permission is the whole point of what I build.
          </p>
        </div>
      </section>

      <section className="fg-words__theme" style={{ marginTop: 48 }} aria-labelledby="who">
        <div>
          <h2 id="who">Who does what</h2>
        </div>
        <div className="fg-p" style={{ display: "grid", gap: 14 }}>
          <p style={{ margin: 0 }}><b>James Brady</b> is me. The writing, theories, open-source tools, and classroom teaching on this site are mine.</p>
          <p style={{ margin: 0 }}><b>Utlyze</b> is the AI studio I co-founded in 2025. We build custom AI systems with client teams and train them to own and run them.</p>
          <p style={{ margin: 0 }}><b>New Reward</b> is the agency I co-founded the same year. We measure how findable a business is across Google and AI assistants, then engineer the fixes.</p>
          <p className="fg-attrib" style={{ margin: 0 }}>
            Client engagements on this site are named by industry only unless a client explicitly clears a named case study.
          </p>
        </div>
      </section>

      <section className="fg-words__theme" style={{ marginTop: 48 }} aria-labelledby="team">
        <div>
          <h2 id="team">Who builds with me</h2>
          <p className="fg-muted">Honest credit by role, the same way our build notes are bylined.</p>
        </div>
        <div className="fg-p" style={{ display: "grid", gap: 14 }}>
          <p style={{ margin: 0 }}><b>Co-founders and partners.</b> I co-founded Utlyze and New Reward with partners who carry real weight across sales, delivery, and operations.</p>
          <p style={{ margin: 0 }}><b>Teammates.</b> New Reward’s platform, client portals, CRM workflows, scoring, and reporting were built together with my team.</p>
          <p style={{ margin: 0 }}><b>Young builders.</b> {team.what}</p>
          <p style={{ margin: 0 }}>
            <b>The AI models.</b> Claude, Codex/GPT, Gemini, and Grok agents running across a local fleet of Macs write
            and verify code under strict gates. Our public build notes credit both the humans and the models.
          </p>
          {credit && (
            <figure style={{ margin: 0 }}>
              <blockquote className="fg-voice" style={{ fontSize: "clamp(20px, 1.9vw, 25px)", lineHeight: 1.3 }}>
                <q>{credit.text}</q>
              </blockquote>
              <figcaption className="fg-attrib">{credit.context}, {fmtDate(credit.date)}</figcaption>
            </figure>
          )}
        </div>
      </section>

      <section className="fg-words__theme" style={{ marginTop: 48 }} aria-labelledby="checked">
        <div>
          <h2 id="checked">How the work gets checked</h2>
        </div>
        <div style={{ display: "grid", gap: 22 }}>
          {FAQ.map((f) => (
            <div key={f.question}>
              <h3 className="fg-h3">{f.question}</h3>
              <p className="fg-p fg-muted" style={{ marginTop: 6 }}>{f.answer}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="fg-words__theme" style={{ marginTop: 48 }} aria-labelledby="wrong">
        <div>
          <h2 id="wrong">What went wrong</h2>
        </div>
        <div className="fg-p" style={{ display: "grid", gap: 14 }}>
          <p style={{ margin: 0 }}>
            The homepage keeps failures beside wins: the August day our fleet ran{" "}
            <Fig n="1,705" m={FLEET_NOTES} /> agent turns to merge one change, the orchestrators I tested and cut, the
            engagements that ended, and research results that remain inconclusive.
          </p>
          <p style={{ margin: 0 }}>
            <Link href="/#lessons">Not all of it turned to glass →</Link>
          </p>
        </div>
      </section>

      <section className="fg-words__theme" style={{ marginTop: 48 }} aria-labelledby="not-his">
        <div>
          <h2 id="not-his">What is not mine</h2>
        </div>
        <div className="fg-p" style={{ display: "grid", gap: 14 }}>
          <p style={{ margin: 0 }}>
            <b>The Architect Loop</b> is Dan McInerney’s design. I forked it, hardened it for our fleet, and had one of
            our fixes{" "}
            <a href="https://github.com/DanMcInerney/architect-loop/pull/170">merged back into Dan’s repository</a> on 13
            September 2026.
          </p>
          <p className="fg-muted" style={{ margin: 0 }}>
            A portfolio that quietly absorbs other people’s work is the opposite of what this site stands for.
          </p>
        </div>
      </section>

      <section className="fg-words__theme" style={{ marginTop: 48 }} aria-labelledby="elsewhere-h" id="elsewhere">
        <div>
          <h2 id="elsewhere-h">Where to find me</h2>
        </div>
        <ul className="fg-p" style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 8 }}>
          <li><a href={SAME_AS[2]} rel="me">X, @of1ai</a> <span className="fg-muted">· short notes while systems are being built</span></li>
          <li><a href={SAME_AS[0]} rel="me">GitHub, CryptoJym</a> <span className="fg-muted">· the public code behind the 3D fulgurite</span></li>
          <li><a href="https://www.utlyze.com/notes">Notes from the build</a> <span className="fg-muted">· longer essays, bylined to me and the AI models that helped write them</span></li>
          <li><a href={SAME_AS[1]} rel="me">LinkedIn</a></li>
          <li><a href={SAME_AS[4]} rel="me">YouTube</a></li>
          <li><a href={SAME_AS[3]} rel="me">Bluesky</a></li>
          <li><span className="fg-rec">{SITE.email}</span> <span className="fg-muted">· or <Link href="/contact">write to me here</Link></span></li>
        </ul>
      </section>

      <section className="fg-words__theme" style={{ marginTop: 48 }} aria-labelledby="how-this-site-was-made-h" id="how-this-site-was-made">
        <div>
          <h2 id="how-this-site-was-made-h">How this site was made</h2>
          <p className="fg-muted">The colophon.</p>
        </div>
        <div style={{ display: "grid", gap: 18 }}>
          <p className="fg-p">
            The Fulgurite concept originated in September 2026 when I commissioned an AI-built portrait derived straight
            from my public record of{" "}
            <Fig n={S.totals.publicRepos} m={`Public repositories under my two GitHub accounts. ${METHOD}`} />{" "}
            repositories and{" "}
            <Fig n={S.totals.mergedPublicAll} m={`Merged public pull requests by my account. ${METHOD}`} /> merged
            changes. Every branch and bead on the sculpture computes deterministically from that record and{" "}
            <code>content/built</code>.
          </p>
          <p className="fg-p">
            In December 2026 the site was rebuilt into direct first-person voice and upgraded with real-time WebGL2 3D
            graphics (both the interactive fulgurite sculpture on the homepage and the 3D strange-attractor manifold in{" "}
            <Link href="/lab">/lab</Link>), engineered together with Gemini 4 Neon and GPT-6.2 Astra.
            {sand ? (
              <>
                {" "}The fulgurite metaphor started from a single note I wrote to an agent:{" "}
                <span className="fg-voice"><q>{sand.text}</q></span>
              </>
            ) : null}
          </p>
          <p className="fg-attrib">
            Type: Newsreader (Production Type), Archivo (Omnibus-Type), Martian Mono (Evil Martians), all under the SIL
            Open Font License. Built with Next.js, React, and Three.js WebGL2.
          </p>
        </div>
      </section>
    </main>
  );
}

function fmtDate(d: string) {
  const [y, m, dd] = d.split("-").map(Number);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${dd} ${months[m - 1]} ${y}`;
}
