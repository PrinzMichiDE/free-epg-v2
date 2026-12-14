const EMPTY = "—";

export function formatJobTimestamp(value: unknown, locale: string): string {
  if (typeof value !== "string" && typeof value !== "number") return EMPTY;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return EMPTY;

  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}
