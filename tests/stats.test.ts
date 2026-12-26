import { describe, expect, it } from "vitest";
import {
  compareMetric,
  compareMetricSets,
  lighthouseMajorVersion,
  median,
  summarize,
  type MetricSet,
} from "@/lib/stats";

describe("median and range (SPEC §5)", () => {
  it("median of odd count is the middle value (unsorted input)", () => {
    expect(median([4.5, 4.0, 4.2])).toBe(4.2);
  });

  it("median of even count averages the two middle values", () => {
    expect(median([1, 2, 3, 10])).toBe(2.5);
  });

  it("throws on empty input", () => {
    expect(() => median([])).toThrow();
    expect(() => summarize([])).toThrow();
  });

  it("summarize reports median, min-max range and count", () => {
    expect(summarize([3, 1, 2])).toEqual({ median: 2, min: 1, max: 3, count: 3 });
  });
});

describe("comparison verdicts (SPEC §7)", () => {
  const before = summarize([4.0, 4.2, 4.5]); // LCP-like, seconds
  const clearlyFaster = summarize([2.0, 2.2, 2.4]);
  const overlapping = summarize([3.6, 3.9, 4.3]);
  const clearlySlower = summarize([5.0, 5.4, 5.9]);

  it("improved when medians differ and ranges do not overlap (lower is better)", () => {
    expect(compareMetric(before, clearlyFaster, "lower-is-better")).toBe("improved");
  });

  it("no clear change when ranges overlap, even if the median moved", () => {
    expect(compareMetric(before, overlapping, "lower-is-better")).toBe("no-clear-change");
  });

  it("worse when ranges do not overlap in the bad direction", () => {
    expect(compareMetric(before, clearlySlower, "lower-is-better")).toBe("worse");
  });

  it("touching endpoints count as overlapping", () => {
    const touching = summarize([2.5, 3.0, 4.0]); // shares endpoint 4.0 with before.max
    expect(compareMetric(before, touching, "lower-is-better")).toBe("no-clear-change");
  });

  it("higher-is-better flips the direction (score)", () => {
    const scoreBefore = summarize([55, 60, 65]);
    const scoreAfter = summarize([80, 85, 90]);
    expect(compareMetric(scoreBefore, scoreAfter, "higher-is-better")).toBe("improved");
    expect(compareMetric(scoreBefore, scoreAfter, "lower-is-better")).toBe("worse");
  });

  it("equal medians are always no clear change", () => {
    expect(compareMetric(before, summarize([4.2]), "lower-is-better")).toBe("no-clear-change");
  });
});

function metricSet(lcp: number[]): MetricSet {
  const s = summarize(lcp);
  return { score: s, fcpMs: s, lcpMs: s, tbtMs: s, cls: s, speedIndexMs: s };
}

describe("compareMetricSets comparability gate (SPEC §7)", () => {
  it("compares when Lighthouse major versions match", () => {
    const result = compareMetricSets(metricSet([4.0, 4.2, 4.5]), metricSet([2.0, 2.2, 2.4]), {
      beforeLighthouseVersion: "13.0.0",
      afterLighthouseVersion: "13.3.0",
      beforeStrategy: "mobile",
      afterStrategy: "mobile",
    });
    expect(result.comparable).toBe(true);
    expect(result.verdicts.lcpMs).toBe("improved");
  });

  it("not comparable when Lighthouse major versions differ", () => {
    const result = compareMetricSets(metricSet([4.0, 4.2, 4.5]), metricSet([2.0, 2.2, 2.4]), {
      beforeLighthouseVersion: "12.8.2",
      afterLighthouseVersion: "13.0.0",
    });
    expect(result.comparable).toBe(false);
    expect(result.verdicts.lcpMs).toBe("not-comparable");
    expect(result.reason).toContain("Lighthouse");
  });

  it("not comparable when strategies differ", () => {
    const result = compareMetricSets(metricSet([4.0, 4.2, 4.5]), metricSet([2.0, 2.2, 2.4]), {
      beforeStrategy: "mobile",
      afterStrategy: "desktop",
      beforeLighthouseVersion: "13.0.0",
      afterLighthouseVersion: "13.0.0",
    });
    expect(result.comparable).toBe(false);
    expect(result.reason).toContain("Strategies differ");
  });

  it("parses Lighthouse major versions", () => {
    expect(lighthouseMajorVersion("13.0.0")).toBe(13);
    expect(lighthouseMajorVersion("junk")).toBeNull();
    expect(lighthouseMajorVersion(null)).toBeNull();
  });
});
