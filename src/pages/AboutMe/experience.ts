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

/** Accumulated experience, without the gaps between roles. */
export const experienceMs = (segments: BarSegment[]): number =>
  segments.reduce((sum, segment) => sum + segment.ms, 0);

/**
 * Total width of the bar: the experience plus one step of headroom, so the
 * current role doesn't end flush against the right edge and the next marker to
 * reach always fits.
 */
export const barTotalMs = (experience: number, step: number): number =>
  experience + step * MS_PER_YEAR;

/** One marker every `step` years, up to the next one to reach. */
export const yearMarkers = (experience: number, step: number): number[] =>
  Array.from(
    {
      length: Math.floor(barTotalMs(experience, step) / (step * MS_PER_YEAR)),
    },
    (_, i) => (i + 1) * step,
  );

const MAX_YEAR_MARKERS = 8;

/**
 * Years between markers: the smallest step that keeps them under the maximum.
 * The largest step can exceed it.
 */
export const yearStep = (experience: number): number =>
  [1, 2].find(
    (step) => yearMarkers(experience, step).length <= MAX_YEAR_MARKERS,
  ) ?? 5;
