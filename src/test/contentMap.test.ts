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
  it("keeps the 59 canonical slugs", () => {
    expect(wpData.content).toHaveLength(59);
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
