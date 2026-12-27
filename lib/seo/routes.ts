// The route universe.
//
// verify-seo asserts sitemap === this list. A route present in one and not the
// other is itself a failure, so there is exactly one place to add a page.

import {
  learn,
  lab,
  indexableLab,
  maxModified,
  now,
  offers,
  theories,
  discoverableTheories,
  work,
} from "@/lib/content";
import { BUILD, CONSULT } from "@/content/offers/build-card";
import fieldwork from "@/lib/fieldwork/pages.json" with { type: "json" };
import { gitLastModified } from "./git";

export type RouteRecord = {
  path: string;
  /** ISO date. Entry routes use dateModified; hand-built routes use git. */
  lastModified: string;
  title: string;
  capsule: string;
  collection: string;
  noindex?: boolean;
};

/** Fallback when git history is unavailable — the newest content date. */
const CONTENT_FLOOR = maxModified([...work, ...theories, ...learn, ...lab, ...offers, now]);

/** The work index capsule, shared by the route table and the page that renders it. */
export const WORK_CAPSULE =
  "The work index lists what James Brady has built, shipped, and put into live production: client systems named by industry, Utlyze and New Reward company builds, university teaching, open-source tools, and the multi-agent fleet, each with its dates and verified status alongside the public GitHub record.";

/**
 * The hub capsule, shared by the route table and the page that renders it. The two prices are Utlyze's published
 * ones, read from the same card the Build page carries, so they cannot drift from it.
 */
export const WORK_WITH_ME_CAPSULE = `Working with James Brady spans four direct paths: building custom AI systems with Utlyze on Consult at ${CONSULT.price} or Build at ${BUILD.price}; improving Google and AI-answer visibility with New Reward; running candidate background checks with Vuplicity; or writing directly about a specific operating problem. Each offer page names who delivers the work and cites every published price.`;

function gitOr(paths: string[], fallback: string): string {
  return gitLastModified(paths) ?? fallback;
}

/** The /words capsule, shared by the route table and the page's JSON-LD. */
export const WORDS_CAPSULE =
  "In my words collects James Brady's verbatim statements on why he builds, teaching, directing AI agents, adversarial questioning, giving credit, serving clients, and owning mistakes, each paired with its date and original context.";

export function buildRoutes(): RouteRecord[] {
  const rows: RouteRecord[] = [];

  rows.push({
    path: "/",
    lastModified: gitOr(
      ["app/(site)/page.tsx", "app/(site)/layout.tsx", "content"],
      CONTENT_FLOOR,
    ),
    title: "James Brady — builds AI systems that show their work",
    capsule:
      "James Brady builds production AI systems with a small team and a fleet of AI agents: client revenue systems named by industry, open-source tools, and university teaching through Utlyze and New Reward. Every figure on this site is computed or sourced from the record, with its method attached.",
    collection: "site",
  });

  rows.push({
    path: "/work",
    lastModified: maxModified(work),
    title: "Work",
    capsule: WORK_CAPSULE,
    collection: "work",
  });
  for (const question of fieldwork) {
    rows.push({
      path: question.path,
      lastModified: question.published,
      title: question.title,
      capsule: question.description,
      collection: "fieldwork",
    });
  }

  for (const entry of work) {
    rows.push({
      path: `/work/${entry.slug}`,
      lastModified: entry.dateModified,
      title: entry.title,
      capsule: entry.answerCapsule,
      collection: "work",
    });
  }

  rows.push({
    path: "/work-with-me",
    lastModified: maxModified(offers),
    title: "Work with me",
    capsule: WORK_WITH_ME_CAPSULE,
    collection: "offers",
  });
  for (const offer of offers) {
    rows.push({
      path: `/work-with-me/${offer.slug}`,
      lastModified: offer.dateModified,
      title: offer.title,
      capsule: offer.answerCapsule,
      collection: "offers",
    });
  }

  rows.push({
    path: "/theories",
    lastModified: maxModified(discoverableTheories),
    title: "Theories",
    capsule:
      "The theories index lists open questions worked in public, with each theory's maturity state shown as prominently as its title.",
    collection: "theories",
  });
  for (const entry of discoverableTheories) {
    rows.push({
      path: `/theories/${entry.slug}`,
      lastModified: entry.dateModified,
      title: entry.title,
      capsule: entry.answerCapsule,
      collection: "theories",
    });
  }

  rows.push({
    path: "/lab",
    lastModified: maxModified(lab),
    title: "Lab",
    capsule:
      "The lab holds interactive 3D artifacts, each shipping with a written explanation page; an artifact without one is excluded from search engines by the loader.",
    collection: "lab",
  });

  rows.push({
    path: "/learn",
    lastModified: maxModified(learn),
    title: "Learn",
    capsule:
      "The learn hub introduces three archived volumes — the Primer, the Manuscript and the Workshop — each kept at its original URL with a dated archive badge.",
    collection: "learn",
  });

  rows.push({
    path: "/about",
    lastModified: gitOr(["app/(site)/about/page.tsx"], CONTENT_FLOOR),
    title: "About",
    capsule:
      "James Brady co-founded Utlyze, an AI systems studio, and New Reward, an AI-visibility agency, in Lehi, Utah. The about page explains who builds what, how every release gets verified before shipping, and how this site was made.",
    collection: "site",
  });

  rows.push({
    path: "/words",
    lastModified: gitOr(["app/(site)/words/page.tsx", "content/words/public.ts"], CONTENT_FLOOR),
    title: "In my words",
    capsule: WORDS_CAPSULE,
    collection: "site",
  });

  rows.push({
    path: "/contact",
    lastModified: gitOr(["app/(site)/contact/page.tsx", "lib/contact.ts"], CONTENT_FLOOR),
    title: "Contact",
    capsule:
      "Contact routes a qualified enquiry to James Brady through the Utlyze lead gateway, and states plainly what makes a project a strong fit.",
    collection: "site",
  });

  rows.push({
    path: "/now",
    lastModified: now.updated,
    title: now.title,
    capsule: now.answerCapsule,
    collection: "now",
  });

  const archive: { path: string; files: string[]; title: string; capsule: string }[] = [
    {
      path: "/primer",
      files: ["app/(site)/primer/page.tsx", "app/(legacy)/primer/page.tsx", "app/primer/page.tsx"],
      title: "The Primer",
      capsule: learn[0].answerCapsule,
    },
    {
      path: "/manuscript",
      files: [
        "app/(site)/manuscript/page.tsx",
        "app/(legacy)/manuscript/page.tsx",
        "app/manuscript/page.tsx",
      ],
      title: "The Manuscript",
      capsule: learn[1].answerCapsule,
    },
    {
      path: "/workshop",
      files: [
        "app/(site)/workshop/page.tsx",
        "app/(legacy)/workshop/page.tsx",
        "app/workshop/page.tsx",
      ],
      title: "The Workshop",
      capsule: learn[2].answerCapsule,
    },
  ];
  for (const l of archive) {
    rows.push({
      path: l.path,
      lastModified: gitOr(l.files, CONTENT_FLOOR),
      title: l.title,
      capsule: l.capsule,
      collection: "archive",
    });
  }

  return rows;
}

/** Indexable routes only — what llms.txt, ai-manifest and the sitemap advertise. */
export function indexableRoutes(): RouteRecord[] {
  const noindexLab = lab.length > 0 && indexableLab.length === 0;
  return buildRoutes().filter((r) => {
    if (r.noindex) return false;
    if (r.path === "/lab" && noindexLab) return false;
    return true;
  });
}
