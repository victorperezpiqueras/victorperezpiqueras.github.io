import type {
  ExperienceData,
  SingleExperienceData,
} from "../../models/AboutMeData";
import { durationMs, endOrNow, MS_PER_YEAR } from "../../shared/lib/dates";

export type CompanyGroup = {
  key: string;
  company: string;
  /** Most recent role first. */
  roles: SingleExperienceData[];
};

/**
 * Groups roles by company, newest first.
 *
 * Pure: it copies before sorting. The previous code called `.sort()` and
 * `.reverse()` on the arrays coming out of `data.json` *during render*, which
 * mutated the imported module and made the order flip on every re-render.
 */
export function toCompanyGroups(experience: ExperienceData[]): CompanyGroup[] {
  const latestEnd = (roles: SingleExperienceData[]) =>
    Math.max(...roles.map((role) => endOrNow(role.endDate).getTime()));

  return experience
    .map((group) => {
      const roles = [...group.experiences].sort(
        (a, b) => endOrNow(b.endDate).getTime() - endOrNow(a.endDate).getTime(),
      );
      return {
        // The same company can appear twice (two separate stints), so the key
        // has to include a date.
        key: `${group.company}-${roles[roles.length - 1]?.startDate ?? ""}`,
        company: group.company,
        roles,
      };
    })
    .sort((a, b) => latestEnd(b.roles) - latestEnd(a.roles));
}

export type BarSegment = {
  key: string;
  /** Combined length of every role merged into this segment. */
  ms: number;
  color: string;
  shortPosition: string;
  category: SingleExperienceData["category"];
  /** Every position title merged into this segment, oldest first. */
  positions: string[];
  startDate: string;
  /** "" while ongoing. */
  endDate: string;
};

/** Chronological, oldest first, flattened across companies. */
export function toChronologicalRoles(
  experience: ExperienceData[],
): SingleExperienceData[] {
  return experience
    .flatMap((group) => group.experiences)
    .slice()
    .sort(
      (a, b) =>
        new Date(a.startDate).getTime() - new Date(b.startDate).getTime(),
    );
}

/**
 * Collapses consecutive roles that share a `shortPosition` into one bar segment,
 * so "Software Engineer" at two companies in a row reads as one stretch.
 */
export function toBarSegments(roles: SingleExperienceData[]): BarSegment[] {
  const segments: BarSegment[] = [];

  for (const role of roles) {
    const previous = segments.at(-1);
    const ms = durationMs(role.startDate, role.endDate);

    if (previous && previous.shortPosition === role.shortPosition) {
      previous.ms += ms;
      previous.endDate = role.endDate;
      previous.positions.push(role.position);
      continue;
    }

    segments.push({
      key: `${role.shortPosition}-${role.startDate}`,
      ms,
      color: role.color,
      shortPosition: role.shortPosition,
      category: role.category,
      positions: [role.position],
      startDate: role.startDate,
      endDate: role.endDate,
    });
  }

  return segments;
}

/**
 * Total width of the bar: every segment plus a year of headroom, so the current
 * role doesn't end flush against the right edge.
 */
export const barTotalMs = (segments: BarSegment[]): number =>
  segments.reduce((sum, segment) => sum + segment.ms, 0) + MS_PER_YEAR;

/**
 * Year markers that sit inside the bar.
 *
 * A marker landing on (or within a hair of) 100% would be half-clipped by the
 * bar's rounded end, so the last one is dropped.
 */
export const yearMarkers = (totalMs: number): number[] =>
  Array.from(
    { length: Math.floor(totalMs / MS_PER_YEAR) },
    (_, i) => i + 1,
  ).filter((year) => (year * MS_PER_YEAR) / totalMs < 0.97);
