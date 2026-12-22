import { describe, expect, it } from "vitest";
import wpData from "../data/wp-content.json";
import {
  getBySlug,
  getCanonicalLocalUrl,
  getCatchAllItems,
  getFichesForModule,
  getKind,
  getKindLabel,
  getModuleForFiche,
  validateLinks,
} from "../lib/contentMap";

describe("contentMap", () => {
  it("keeps the 57 canonical slugs", () => {
    expect(wpData.content).toHaveLength(57);
  });

  it("keeps counts metadata aligned with the content list", () => {
    expect(wpData.counts.content).toBe(wpData.content.length);
    expect(wpData.counts.posts).toBe(
      wpData.content.filter((item) => item.type === "post").length,
    );
    expect(wpData.counts.pages).toBe(
      wpData.content.filter((item) => item.type === "page").length,
    );
  });

  it("derives kinds from categories", () => {
    expect(getKind(getBySlug("paver-des-figures"))).toBe("module");
    expect(getKind(getBySlug("suites-de-carres"))).toBe("sequence");
    expect(getKind(getBySlug("paver-une-figure-1"))).toBe("fiche");
  });

  it("maps known fiches to their module", () => {
    expect(getModuleForFiche("paver-une-figure-1")).toBe("paver-des-figures");
    expect(getModuleForFiche("paver-une-figure-3")).toBe("paver-des-figures");
    expect(getModuleForFiche("puzzle-sam-loyd-3")).toBe("puzzle-sam-loyd");
  });

  it("lists fiches for a module", () => {
    const fiches = getFichesForModule("paver-des-figures");
    expect(fiches).toContain("paver-une-figure-1");
    expect(fiches).toContain("paver-une-figure-3");
  });

  it("validates links without dangling references", () => {
    const { valid, errors } = validateLinks();
    expect(errors).toEqual([]);
    expect(valid).toBe(true);
  });

  it("returns null for an unknown fiche", () => {
    expect(getModuleForFiche("fiche-inconnue")).toBeNull();
  });

  it("serves decouvrir-interface-grandeurs on canonical /modules/ route", () => {
    expect(getCanonicalLocalUrl("decouvrir-interface-grandeurs")).toBe(
      "/modules/decouvrir-interface-grandeurs/",
    );
    expect(
      getCatchAllItems().some((i) => i.slug === "decouvrir-interface-grandeurs"),
    ).toBe(false);
  });

  it("excludes removed duplicate slug from catch-all", () => {
    expect(
      getCatchAllItems().some((i) => i.slug === "figures-geometriques-a-partir-de-5-ans"),
    ).toBe(false);
  });

  it("removes the obsolete page from data, catch-all routes and links", () => {
    expect(getBySlug("titre-du-module")).toBeUndefined();
    expect(
      getCatchAllItems().some(
        (i) =>
          i.slug === "titre-du-module" ||
          i.routePath === "2022/03/14/titre-du-module" ||
          i.localUrl === "/2022/03/14/titre-du-module/",
      ),
    ).toBe(false);
    expect(
      wpData.content.some((item) =>
        item.contentHtml.includes("/2022/03/14/titre-du-module/"),
      ),
    ).toBe(false);
  });

  it("removes the obsolete actions page from data and catch-all routes", () => {
    expect(getBySlug("actions")).toBeUndefined();
    expect(
      getCatchAllItems().some(
        (i) =>
          i.slug === "actions" ||
          i.routePath === "actions" ||
          i.localUrl === "/actions/",
      ),
    ).toBe(false);
  });

  it("keeps the module preview image without its obsolete link", () => {
    const html = getBySlug("modules")?.contentHtml ?? "";
    expect(html).toContain(
      'src="/wp-content/uploads/2022/12/modele-page-module-1024x745.png"',
    );
    expect(html).not.toContain('<a href="/2022/03/14/titre-du-module/">');
  });

  it("labels kinds for card eyebrows", () => {
    expect(getKindLabel("module")).toBe("Module");
    expect(getKindLabel("sequence")).toBe("Séquence");
    expect(getKindLabel("fiche")).toBe("Fiche");
    expect(getKindLabel("autre")).toBe("Article");
    expect(getKindLabel(undefined)).toBe("Article");
  });

  it("maps WP module page slugs to module kind", () => {
    expect(getKind(getBySlug("prise-en-main-de-la-planche-geoplan"))).toBe("module");
    expect(getKind(getBySlug("apprenti-geometre-mobile-et-la-planche-geoplan"))).toBe(
      "module",
    );
    expect(getKindLabel(getKind(getBySlug("prise-en-main-de-la-planche-geoplan")))).toBe(
      "Module",
    );
  });

  it("maps promoted sequence slug to sequence kind", () => {
    expect(getKind(getBySlug("geoplan-physique-et-numerique-a-partir-de-5-ans"))).toBe(
      "sequence",
    );
    expect(
      getKindLabel(getKind(getBySlug("geoplan-physique-et-numerique-a-partir-de-5-ans"))),
    ).toBe("Séquence");
  });
});
