import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

import { Fig } from "@/components/fg/Fig";
import { amount, countWord, publishedMethod, Row, WithFigs } from "@/components/fg/Offer";
import { JsonLd } from "@/components/site/instruments";
import { BUILD, BUILD_CARD, COACH_PROMISE, CONSULT } from "@/content/offers/build-card";
import { offers } from "@/lib/content";
import { collectionGraph, serializeGraph } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo/metadata";
import { WORK_WITH_ME_CAPSULE } from "@/lib/seo/routes";

/** The ways in: every offer, plus writing directly. Computed so the heading can never drift. */
const WAYS = offers.length + 1;

export const metadata: Metadata = pageMetadata({
  path: "/work-with-me",
  title: "Work with me",
  description: `${countWord(WAYS)} direct ways to work with James Brady: build AI systems with Utlyze, get found with New Reward, run background checks with Vuplicity, or write directly.`,
  og: { image: "/og/default.png", imageAlt: "James Brady — ways to work together" },
});

const PRICE_METHOD = publishedMethod("Utlyze", BUILD_CARD.sources[0]);

const DOORS: Record<string, { by: string; heading: string; text: ReactNode; go: string }> = {
  "build-a-system": {
    by: "Utlyze · Consult or Build",
    heading: "Build with Utlyze",
    text: (
      <>
        <p>Build-with-you coaches. {COACH_PROMISE}</p>
        <p className="fgb-door__price">
          Consult <Fig n={CONSULT.price} m={PRICE_METHOD} /> · Build <Fig n={BUILD.price} m={PRICE_METHOD} />
        </p>
      </>
    ),
    go: "Consult or Build →",
  },
  "get-found": {
    by: "New Reward · Google and AI answers",
    heading: "Get found with New Reward",
    text: (
      <p>
        New Reward scores how your business shows up in Google and major AI assistants, executes the work you approve
        each month, and shows you what moved.
      </p>
    ),
    go: "How it works →",
  },
  "background-screening": {
    by: "Vuplicity · Background screening",
    heading: "Background checks with Vuplicity",
    text: (
      <p>
        Vuplicity runs background checks for your hires, with candidate consent and FCRA workflows built in. Package
        pricing is published on Vuplicity’s own site.
      </p>
    ),
    go: "How a check runs →",
  },
};

export default function WorkWithMePage() {
  return (
    <main id="main" tabIndex={-1} className="fg-page fgb">
      <JsonLd
        json={serializeGraph(
          collectionGraph({
            path: "/work-with-me",
            name: "Work with me",
            description: WORK_WITH_ME_CAPSULE,
            items: offers.map((o) => ({ path: `/work-with-me/${o.slug}`, name: o.title })),
          }),
        )}
      />

      <header className="fg-page__head">
        <p className="fg-eyebrow">Work with me</p>
        <h1 className="fg-h1">{countWord(WAYS)} ways to work together.</h1>
        <p className="fg-p">
          <WithFigs
            text={WORK_WITH_ME_CAPSULE}
            figures={[
              { n: amount(CONSULT.price), m: PRICE_METHOD },
              { n: amount(BUILD.price), m: PRICE_METHOD },
            ]}
          />
        </p>
      </header>

      <div className="fgb-doors">
        {offers.map((o) => {
          const d = DOORS[o.slug];
          return (
            <article key={o.slug} className="fg-door fgb-door">
              <p className="fgb-door__by">{d?.by ?? o.deliveredBy.name}</p>
              <h2>
                <Link className="fgb-door__link" href={`/work-with-me/${o.slug}`}>
                  {d?.heading ?? o.title}
                </Link>
              </h2>
              {d?.text ?? <p>{o.summary}</p>}
              <span className="fg-door__go" aria-hidden="true">
                {d?.go ?? `${o.ctaLabel} →`}
              </span>
            </article>
          );
        })}
        <article className="fg-door fgb-door">
          <p className="fgb-door__by">Direct</p>
          <h2>
            <Link className="fgb-door__link" href="/contact">
              Write to me directly
            </Link>
          </h2>
          <p>Not sure which path fits, or want to build this way inside your own operation? Tell me what needs to change.</p>
          <span className="fg-door__go" aria-hidden="true">
            Contact →
          </span>
        </article>
      </div>

      <div className="fgb-rows">
        <Row id="boundaries" title="Strong fit, and clear boundaries">
          <div className="fgb-fit">
            <div className="fgb-fit__col fgb-fit__col--yes">
              <h3>What makes a strong fit</h3>
              <ul>
                <li>A concrete operating bottleneck costing real revenue, time, or reliability today.</li>
                <li>Direct access to the decision-makers, process, and data the system needs to serve.</li>
                <li>Agreement up front on how we will measure success before choosing tools.</li>
                <li>Desire to own and understand the finished system once it goes live.</li>
              </ul>
            </div>
            <div className="fgb-fit__col">
              <h3>What I do not take on</h3>
              <ul>
                <li>AI demos built for slide decks with no path into daily operations.</li>
                <li>Vague headcount-replacement pitches disconnected from real workflow truth.</li>
                <li>Black-box builds nobody on your team is allowed to inspect or verify.</li>
                <li>Open-ended retainers without clear ownership, milestones, or measurable outcomes.</li>
              </ul>
            </div>
          </div>
        </Row>

        <Row id="which" title="Which one is which">
          <div className="fgb-prose">
            <p>
              If customers cannot find your business in Google or AI answers, start with New Reward. If your team repeats
              work that an inspected AI system should carry, start with Utlyze: a Consult block if you want the concrete
              plan first, or Build if you want it built and deployed with your team. If you are hiring, Vuplicity runs
              the screening checks.
            </p>
            <p>
              If your problem spans more than one of these, say so in a single note. Every enquiry routes cleanly through
              the same contact form.
            </p>
          </div>
        </Row>
      </div>
    </main>
  );
}
