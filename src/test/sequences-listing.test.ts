import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import {
  getBySlug,
  getCanonicalLocalUrl,
  getCatchAllItems,
  getListedSequences,
  isListedSequence,
} from "../lib/contentMap";

describe("sequences listing", () => {
  it("archives hors-PDF", () => {
    expect(isListedSequence(getBySlug("introduire-les-nombres-decimaux"))).toBe(false);
    expect(getListedSequences().some((i) => i.slug === "introduire-les-nombres-decimaux")).toBe(false);
  });
  it("promotes S4 geoplan", () => {
    const s4 = getBySlug("geoplan-physique-et-numerique-a-partir-de-5-ans");
    expect(s4).toBeDefined();
    expect(isListedSequence(s4)).toBe(true);
  });
  it("lists 4 PDF + S4", () => {
    expect(getListedSequences()).toHaveLength(5);
  });
  it("keeps restorable backup", () => {
    expect(existsSync("src/data/_backup/introduire-les-nombres-decimaux.json")).toBe(true);
  });
  it("excludes listed sequences from catch-all items", () => {
    expect(getCanonicalLocalUrl("agrandissements")).toBe("/sequences/agrandissements/");
    expect(getCatchAllItems().some((i) => i.slug === "agrandissements")).toBe(false);
  });
});
