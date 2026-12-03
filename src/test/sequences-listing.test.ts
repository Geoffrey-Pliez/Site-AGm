import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import {
  getBySlug,
  getCanonicalLocalUrl,
  getListedSequences,
  getSequenceRedirectForRoutePath,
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
  it("resolves agrandissements to its canonical sequence URL", () => {
    expect(getCanonicalLocalUrl("agrandissements")).toBe("/sequences/agrandissements/");
  });
  it("redirects the legacy dated path to the canonical sequence URL", () => {
    expect(getSequenceRedirectForRoutePath("2023/07/05/agrandissements")).toBe(
      "/sequences/agrandissements/",
    );
    expect(getSequenceRedirectForRoutePath("sequences/agrandissements")).toBeNull();
  });
});
