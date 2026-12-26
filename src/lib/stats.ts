/**
 * Median / range and before-after verdicts (SPEC §5 and §7).
 *
 * A metric is "improved" or "worse" only if the medians differ AND the
 * two min-max ranges do not overlap. Overlapping ranges (including
 * ranges that only touch at an endpoint) are "no-clear-change".
 */

export interface MetricSummary {
  median: number;
  min: number;
  max: number;
  count: number;
}

export function median(values: readonly number[]): number {
  if (values.length === 0) throw new Error("median() needs at least one value.");
  for (const v of values) {
    if (!Number.isFinite(v)) throw new Error("median() received a non-finite value.");
  }
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1
    ? sorted[mid]
    : (sorted[mid - 1] + sorted[mid]) / 2;
}

export function summarize(values: readonly number[]): MetricSummary {
  if (values.length === 0) throw new Error("summarize() needs at least one value.");
  return {
    median: median(values),
    min: Math.min(...values),
    max: Math.max(...values),
    count: values.length,
  };
}

export type MetricDirection = "higher-is-better" | "lower-is-better";
export type MetricVerdict = "improved" | "worse" | "no-clear-change" | "not-comparable";

export function compareMetric(
  before: MetricSummary,
  after: MetricSummary,
  direction: MetricDirection,
): MetricVerdict {
  if (after.median === before.median) return "no-clear-change";

  const afterEntirelyLower = after.max < before.min;
  const afterEntirelyHigher = before.max < after.min;
  if (!afterEntirelyLower && !afterEntirelyHigher) return "no-clear-change";

  const favourable = direction === "lower-is-better" ? afterEntirelyLower : afterEntirelyHigher;
  return favourable ? "improved" : "worse";
}

/** Metrics stored per run (SPEC §3/§5). Score is 0-100, higher is better. */
export interface MetricSet {
  score: MetricSummary;
  fcpMs: MetricSummary;
  lcpMs: MetricSummary;
  tbtMs: MetricSummary;
  cls: MetricSummary;
  speedIndexMs: MetricSummary;
}

export type MetricKey = keyof MetricSet;

const DIRECTIONS: Record<MetricKey, MetricDirection> = {
  score: "higher-is-better",
  fcpMs: "lower-is-better",
  lcpMs: "lower-is-better",
  tbtMs: "lower-is-better",
  cls: "lower-is-better",
  speedIndexMs: "lower-is-better",
};

export function lighthouseMajorVersion(version: string | null | undefined): number | null {
  if (!version) return null;
  const major = Number.parseInt(version.split(".")[0], 10);
  return Number.isInteger(major) && major >= 0 ? major : null;
}

export interface ComparisonMeta {
  beforeLighthouseVersion?: string | null;
  afterLighthouseVersion?: string | null;
  beforeStrategy?: string | null;
  afterStrategy?: string | null;
}

export interface ComparisonResult {
  comparable: boolean;
  reason?: string;
  verdicts: Record<MetricKey, MetricVerdict>;
}

export function compareMetricSets(
  before: MetricSet,
  after: MetricSet,
  meta: ComparisonMeta = {},
): ComparisonResult {
  const notComparable = (reason: string): ComparisonResult => ({
    comparable: false,
    reason,
    verdicts: {
      score: "not-comparable",
      fcpMs: "not-comparable",
      lcpMs: "not-comparable",
      tbtMs: "not-comparable",
      cls: "not-comparable",
      speedIndexMs: "not-comparable",
    },
  });

  if (
    meta.beforeStrategy &&
    meta.afterStrategy &&
    meta.beforeStrategy !== meta.afterStrategy
  ) {
    return notComparable(
      `Strategies differ (${meta.beforeStrategy} vs ${meta.afterStrategy}); not comparable.`,
    );
  }

  const beforeMajor = lighthouseMajorVersion(meta.beforeLighthouseVersion);
  const afterMajor = lighthouseMajorVersion(meta.afterLighthouseVersion);
  if (beforeMajor === null || afterMajor === null || beforeMajor !== afterMajor) {
    return notComparable(
      `Lighthouse major versions differ or are unknown (${meta.beforeLighthouseVersion ?? "unknown"} vs ${meta.afterLighthouseVersion ?? "unknown"}); not comparable.`,
    );
  }

  const verdicts = Object.fromEntries(
    (Object.keys(DIRECTIONS) as MetricKey[]).map((key) => [
      key,
      compareMetric(before[key], after[key], DIRECTIONS[key]),
    ]),
  ) as Record<MetricKey, MetricVerdict>;

  return { comparable: true, verdicts };
}
