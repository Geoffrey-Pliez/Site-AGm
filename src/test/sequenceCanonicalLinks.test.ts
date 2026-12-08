import { describe, expect, it } from "vitest";
import { modules } from "../data/site";
import {
  WP_MODULE_PAGE_SLUGS,
  canonicalizeSequenceHtml,
  getBySlug,
  getListedSequences,
} from "../lib/contentMap";

const KNOWN_MODULE_ROUTES = new Set([
  ...modules.map((m) => `/modules/${m.slug}/`),
  ...WP_MODULE_PAGE_SLUGS.map((s) => `/modules/${s}/`),
]);

describe("canonicalizeSequenceHtml", () => {
  it("rewrites dated module hrefs to /modules/ canonical", () => {
    expect(
      canonicalizeSequenceHtml('<a href="/2022/12/15/construire-des-figures/">x</a>'),
    ).toBe('<a href="/modules/construire-des-figures/">x</a>');
  });
  it("maps comparer-deux-figures to comparer-des-figures", () => {
    expect(
      canonicalizeSequenceHtml('<a href="/2021/06/21/comparer-deux-figures/">x</a>'),
    ).toBe('<a href="/modules/comparer-des-figures/">x</a>');
  });
  it("rewrites decouvrir-interface-grandeurs dated href to /modules/ canonical", () => {
    expect(
      canonicalizeSequenceHtml('<a href="/2021/06/11/decouvrir-interface-grandeurs/">x</a>'),
    ).toBe('<a href="/modules/decouvrir-interface-grandeurs/">x</a>');
  });
  it("leaves uploads and unknown dated hrefs untouched", () => {
    const html =
      '<a href="/wp-content/uploads/2023/01/f.pdf">x</a><a href="/1999/01/01/inconnu/">y</a>';
    expect(canonicalizeSequenceHtml(html)).toBe(html);
  });
  it("maps every WP module page slug to an existing item", () => {
    expect(WP_MODULE_PAGE_SLUGS.map(getBySlug).every(Boolean)).toBe(true);
  });
  it("leaves zero dated hrefs in listed sequences including geoplan", () => {
    for (const seq of getListedSequences()) {
      const html = canonicalizeSequenceHtml(seq.contentHtml || "");
      expect(html.match(/href="\/\d{4}\/\d{2}\/\d{2}\//g) ?? []).toEqual([]);
    }
  });
  it("rewrites geoplan dated hrefs to /modules/ canonical", () => {
    const seq = getBySlug("geoplan-physique-et-numerique-a-partir-de-5-ans");
    const html = canonicalizeSequenceHtml(seq?.contentHtml || "");
    expect(html).toContain('href="/modules/prise-en-main-de-la-planche-geoplan/"');
    expect(html).toContain('href="/modules/prise-en-main-dapprenti-geometre-mobile-des-5-ans/"');
    expect(html).toContain('href="/modules/apprenti-geometre-mobile-et-la-planche-geoplan/"');
  });
  it("resolves every /modules/ href in listed sequences", () => {
    const unknown: string[] = [];
    for (const seq of getListedSequences()) {
      const html = canonicalizeSequenceHtml(seq.contentHtml || "");
      for (const m of html.matchAll(/href="(\/modules\/[^"]*)"/g)) {
        if (!KNOWN_MODULE_ROUTES.has(m[1])) unknown.push(`${seq.slug} :: ${m[1]}`);
      }
    }
    expect(unknown).toEqual([]);
  });
});
