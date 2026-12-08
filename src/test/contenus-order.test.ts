import { describe, expect, it } from "vitest";
import wpData from "../data/wp-content.json";
import { getKind } from "../lib/contentMap";

const KIND_RANK = {
  sequence: 0,
  module: 1,
  fiche: 2,
  autre: 3,
} as const;

describe("contenus order", () => {
  it("assigns stable kind ranks", () => {
    const ranks = wpData.content.map((item) => KIND_RANK[getKind(item)]);
    expect(Math.min(...ranks)).toBe(0);
    expect(Math.max(...ranks)).toBe(3);
  });

  it("sorts stably by kind rank", () => {
    const originalIndex = new Map(wpData.content.map((item, index) => [item, index]));
    const sorted = [...wpData.content].sort(
      (a, b) => KIND_RANK[getKind(a)] - KIND_RANK[getKind(b)],
    );

    const sortedRanks = sorted.map((item) => KIND_RANK[getKind(item)]);
    expect(sortedRanks).toEqual([...sortedRanks].sort((a, b) => a - b));

    for (let i = 1; i < sorted.length; i++) {
      if (KIND_RANK[getKind(sorted[i - 1])] === KIND_RANK[getKind(sorted[i])]) {
        expect(originalIndex.get(sorted[i - 1])!).toBeLessThan(
          originalIndex.get(sorted[i])!,
        );
      }
    }
  });
});
