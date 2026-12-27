import FieldScripts from "./FieldScripts";
import "./field.css";
import { JsonLd } from "@/components/fg/Reading";
import { collectionGraph, homeGraph, serializeGraph } from "@/lib/schema";
import { personRef, websiteNode } from "@/lib/schema/entities";
import { pageMetadata } from "@/lib/seo/metadata";
import pages from "@/lib/fieldwork/pages.json";

export type FieldRecord = typeof pages[number];
export const [index, ...questions] = pages;

export function fieldMetadata(p: FieldRecord) {
  const info = pageMetadata({
    path: p.path,
    title: p.title,
    description: p.description,
    og: { image: p.image, imageAlt: p.imageAlt },
    type: p.slug ? "article" : "website",
    publishedTime: p.stamp,
    modifiedTime: p.stamp,
  });
  return {
    ...info,
    alternates: {
      ...info.alternates,
      types: { "application/rss+xml": "/field-art/feed.xml" },
    },
  };
}

export function FieldPage({ page }: { page: FieldRecord }) {
  const graph = page.slug
    ? [...homeGraph(), {
        "@type": "Article",
        "@id": page.url + "#article",
        url: page.url,
        headline: page.title,
        description: page.description,
        image: new URL(page.image, page.url).href,
        isPartOf: { "@id": websiteNode["@id"] },
        author: personRef,
        publisher: personRef,
        datePublished: page.stamp,
        dateModified: page.stamp,
      }]
    : collectionGraph({
        path: page.path,
        name: page.title,
        description: page.description,
        items: questions.map((q) => ({ path: q.path, name: q.title })),
      });
  // Only the pre-escaped, checked-in HTML of this edition is rendered.
  return (
    <>
      <JsonLd json={serializeGraph(graph)} />
      <div dangerouslySetInnerHTML={{ __html: page.html }} />
      <FieldScripts key={page.path} />
    </>
  );
}
