import { describe, expect, it } from "vitest";
import wpData from "../data/wp-content.json";
import { modules } from "../data/site";
import { WP_MODULE_PAGE_SLUGS, getListedSequences } from "../lib/contentMap";

const byLocal = new Map(
  (wpData.content as { localUrl: string; slug: string }[]).map((i) => [i.localUrl, i.slug]),
);
const SITE_ROUTES = ["/modules/", "/sequences/", "/contenus/", "/actions/", "/wordpress/"];

function internalHrefs(html: string): string[] {
  const out: string[] = [];
  const re = /href="([^"]+)"/g;
  let m;
  while ((m = re.exec(html)) !== null) {
    const h = m[1].replace(/&amp;/g, "&");
    if (h.startsWith("/wp-content") || h.startsWith("http") || h.startsWith("#") || h.startsWith("mailto:")) continue;
    if (h.startsWith("/") && !h.startsWith("//")) out.push(h);
  }
  return out;
}

const moduleSlugs = new Set([
  ...modules.map((m) => `/modules/${m.slug}/`),
  ...WP_MODULE_PAGE_SLUGS.map((s) => `/modules/${s}/`),
]);

describe("sequence internal links", () => {
  it("resolves every internal href in listed sequences", () => {
    const broken: string[] = [];
    for (const seq of getListedSequences()) {
      for (const h of internalHrefs(seq.contentHtml || "")) {
        if (h.startsWith("//")) { broken.push(`${seq.slug} :: ${h} (double-slash)`); continue; }
        if (h.startsWith("/?p=")) { broken.push(`${seq.slug} :: ${h} (preview id)`); continue; }
        if (h === "/modules/" || moduleSlugs.has(h)) continue;
        if (h.startsWith("/modules/")) { broken.push(`${seq.slug} :: ${h} (unknown module slug)`); continue; }
        if (SITE_ROUTES.some((r) => h === r || h.startsWith(r))) continue;
        if (!byLocal.has(h)) broken.push(`${seq.slug} :: ${h} (no target)`);
      }
    }
    expect(broken).toEqual([]);
  });
});
