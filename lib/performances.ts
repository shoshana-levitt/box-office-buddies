const TIMES = ["matinee", "evening"];
const STATUSES = ["preview"];
const PURCHASE_METHODS = ["lottery", "rush"];
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

interface PerformanceDetails {
  date: Date;
  time: string;
  status: string | null;
  purchaseMethod: string | null;
}

type ParseResult =
  | { data: PerformanceDetails; error?: never }
  | { data?: never; error: string };

// Accepts only real calendar dates in YYYY-MM-DD format
function parseDate(value: unknown) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }
  const date = new Date(`${value}T00:00:00.000Z`);
  if (isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    return null;
  }
  return date;
}

// Validates the user-editable fields of a performance
export function parsePerformanceDetails(
  body: Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any
): ParseResult {
  const { time } = body;
  const status = body.status || null;
  const purchaseMethod = body.purchaseMethod || null;
  const date = parseDate(body.date);

  if (!date) return { error: "Invalid date" };
  // One day of leeway, since the user's timezone may be ahead of the server's
  if (date.getTime() > Date.now() + ONE_DAY_MS) {
    return { error: "Date cannot be in the future" };
  }
  if (!TIMES.includes(time)) return { error: "Invalid time" };
  if (status && !STATUSES.includes(status)) return { error: "Invalid status" };
  if (purchaseMethod && !PURCHASE_METHODS.includes(purchaseMethod)) {
    return { error: "Invalid purchase method" };
  }

  return { data: { date, time, status, purchaseMethod } };
}
