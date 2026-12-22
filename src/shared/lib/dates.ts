const MS_PER_YEAR = 1000 * 60 * 60 * 24 * 365.25;
const MS_PER_MONTH = MS_PER_YEAR / 12;

const shortMonth = (date: Date) => {
  const month = date.toLocaleString("en-GB", { month: "short" });
  return month.charAt(0).toUpperCase() + month.slice(1);
};

/** An empty/missing end date means "still ongoing". */
export const endOrNow = (endDate: string): Date =>
  endDate ? new Date(endDate) : new Date();

export const durationMs = (startDate: string, endDate: string): number =>
  Math.max(0, endOrNow(endDate).getTime() - new Date(startDate).getTime());

/**
 * Human date range, e.g. `Jan – Sep 2021`, `Mar 2019 – Jan 2021`,
 * `Sep 2023 – Present`. With `includeMonths: false` only years are shown.
 */
export function formatRange(
  startDate: string,
  endDate: string,
  includeMonths = true,
): string {
  const start = new Date(startDate);
  const end = endOrNow(endDate);
  const startYear = start.getFullYear();
  const endYear = end.getFullYear();

  const startPart = includeMonths ? `${shortMonth(start)} ` : "";
  const endPart = includeMonths ? `${shortMonth(end)} ` : "";

  if (!endDate) return `${startPart}${startYear} – Present`;
  if (startYear === endYear) {
    return includeMonths
      ? `${shortMonth(start)} – ${shortMonth(end)} ${startYear}`
      : `${startYear}`;
  }
  return `${startPart}${startYear} – ${endPart}${endYear}`;
}

/** `2 years and 4 months`, `7 months`, `1 year`. */
export function humanDuration(ms: number): string {
  const totalMonths = Math.max(0, Math.round(ms / MS_PER_MONTH));
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;

  const parts: string[] = [];
  if (years > 0) parts.push(`${years} year${years > 1 ? "s" : ""}`);
  if (months > 0) parts.push(`${months} month${months > 1 ? "s" : ""}`);
  return parts.length ? parts.join(" and ") : "less than a month";
}

export { MS_PER_YEAR };
