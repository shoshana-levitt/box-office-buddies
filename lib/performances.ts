const TIMES = ["matinee", "evening"];
const STATUSES = ["preview"];
const PURCHASE_METHODS = ["lottery", "rush"];
const PRECISION_BY_LENGTH: Record<number, string> = {
  4: "year",
  7: "month",
  10: "day",
};
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

interface PerformanceDetails {
  date: Date | null;
  datePrecision: string;
  time: string | null;
  status: string | null;
  purchaseMethod: string | null;
}

type ParseResult =
  | { data: PerformanceDetails; error?: never }
  | { data?: never; error: string };

// Accepts a real calendar date that may be missing its day, or its month and
// day: YYYY, YYYY-MM or YYYY-MM-DD
function parsePartialDate(value: unknown) {
  if (typeof value !== "string" || !/^\d{4}(-\d{2}){0,2}$/.test(value)) {
    return null;
  }
  const fullDate = value + "-01-01".slice(value.length - 4);
  const date = new Date(`${fullDate}T00:00:00.000Z`);
  if (isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== fullDate) {
    return null;
  }
  return { date, datePrecision: PRECISION_BY_LENGTH[value.length] };
}

// The reverse of parsePartialDate: only the known part of a stored date
export function toPartialDate(date: Date | null, datePrecision: string) {
  if (!date) return null;
  const length = { year: 4, month: 7 }[datePrecision] ?? 10;
  return date.toISOString().slice(0, length);
}

interface SortablePerformance {
  id: number;
  showName: string;
  date: string | null; // YYYY, YYYY-MM or YYYY-MM-DD
  time: string | null;
}

// Earliest time of day first, unknown last
function timeRank(time: string | null) {
  return time === "matinee" ? 0 : time === "evening" ? 1 : 2;
}

// Sorts by most recent year, then January to December within each year.
// Performances missing part of their date go at the end of the period that is
// known (month, year, or the whole list), A to Z.
export function comparePerformances(
  a: SortablePerformance,
  b: SortablePerformance
) {
  const aParts = a.date?.split("-") ?? [];
  const bParts = b.date?.split("-") ?? [];
  for (let i = 0; i < 3; i++) {
    if (aParts[i] === bParts[i]) continue;
    if (!aParts[i]) return 1;
    if (!bParts[i]) return -1;
    const ascending = aParts[i].localeCompare(bParts[i]);
    return i === 0 ? -ascending : ascending;
  }

  const byTime = timeRank(a.time) - timeRank(b.time);
  const byName = a.showName.localeCompare(b.showName, "en");
  const isFullDate = aParts.length === 3;
  return (isFullDate ? byTime || byName : byName || byTime) || a.id - b.id;
}

function pluralize(count: number, noun: string) {
  return `${count} ${noun}${count === 1 ? "" : "s"}`;
}

// A production seen more than once is counted once, e.g.
// "2 productions · 3 performances"
export function formatCounts(performances: { showId: number }[]) {
  const productionCount = new Set(performances.map(({ showId }) => showId)).size;
  return [
    pluralize(productionCount, "production"),
    pluralize(performances.length, "performance"),
  ].join(" · ");
}

// Validates the user-editable fields of a performance
export function parsePerformanceDetails(
  body: Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any
): ParseResult {
  const time = body.time || null;
  const status = body.status || null;
  const purchaseMethod = body.purchaseMethod || null;
  const parsedDate = body.date
    ? parsePartialDate(body.date)
    : { date: null, datePrecision: "day" };

  if (!parsedDate) return { error: "Invalid date" };
  const { date, datePrecision } = parsedDate;
  // One day of leeway, since the user's timezone may be ahead of the server's
  if (date && date.getTime() > Date.now() + ONE_DAY_MS) {
    return { error: "Date cannot be in the future" };
  }
  if (time && !TIMES.includes(time)) return { error: "Invalid time" };
  if (status && !STATUSES.includes(status)) return { error: "Invalid status" };
  if (purchaseMethod && !PURCHASE_METHODS.includes(purchaseMethod)) {
    return { error: "Invalid purchase method" };
  }

  return { data: { date, datePrecision, time, status, purchaseMethod } };
}
