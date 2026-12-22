import { useMemo, type CSSProperties } from "react";
import { BsFillFlagFill } from "react-icons/bs";
import { FaCode } from "react-icons/fa";
import { ImLab } from "react-icons/im";
import { IoMdSchool } from "react-icons/io";

import type {
  ExperienceCategory,
  ExperienceData,
} from "../../../models/AboutMeData";
import {
  formatRange,
  humanDuration,
  MS_PER_YEAR,
} from "../../../shared/lib/dates";
import { Tooltip } from "../../../shared/ui/Tooltip";
import {
  barTotalMs,
  toBarSegments,
  toChronologicalRoles,
  yearMarkers,
  type BarSegment,
} from "../experience";
import "./ExperienceBar.css";

const CATEGORY_ICONS: Record<ExperienceCategory, typeof FaCode> = {
  dev: FaCode,
  internship: IoMdSchool,
  rdi: ImLab,
};

/** Below this share of the bar a segment is too narrow to hold an icon. */
const ICON_MIN_SHARE = 0.07;
/** …and below this, too narrow for a text label. */
const LABEL_MIN_SHARE = 0.18;

function CategoryIcon({
  category,
  className,
}: {
  category: ExperienceCategory;
  className?: string;
}) {
  const Icon = CATEGORY_ICONS[category] ?? FaCode;
  return <Icon aria-hidden="true" className={className} />;
}

const segmentDescription = (segment: BarSegment) =>
  `${segment.positions.join(" → ")} · ${formatRange(
    segment.startDate,
    segment.endDate,
  )} · ${humanDuration(segment.ms)}`;

const yearLabel = (year: number) => `${year} year${year > 1 ? "s" : ""}`;

/**
 * Proportional career bar.
 *
 * Segments are flex children whose `flex-grow` is the role's duration in
 * milliseconds, so the widths are exact and the bar fills 100% of its container.
 * The previous version positioned every segment absolutely with a `left: X%` and
 * multiplied everything by a `percentageFactor = 90` to stop the last one
 * escaping the bar — none of that is needed once flex does the distribution.
 */
function ExperienceBar({ experiences }: { experiences: ExperienceData[] }) {
  const { segments, totalMs, markers } = useMemo(() => {
    const list = toBarSegments(toChronologicalRoles(experiences));
    const total = barTotalMs(list);
    return { segments: list, totalMs: total, markers: yearMarkers(total) };
  }, [experiences]);

  const headroomMs = totalMs - segments.reduce((sum, s) => sum + s.ms, 0);

  return (
    <div>
      <div className="relative">
        <div className="flex h-9 w-full overflow-hidden rounded-full bg-surface-2 ring-1 ring-edge-subtle ring-inset">
          {segments.map((segment, index) => {
            const share = segment.ms / totalMs;
            const next = segments[index + 1];
            return (
              <div
                key={segment.key}
                className="experience-bar__segment"
                style={
                  {
                    flexGrow: segment.ms,
                    // Blend into the next role's colour at the seam.
                    background: next
                      ? `linear-gradient(90deg, ${segment.color} 0%, ${segment.color} 88%, ${next.color} 100%)`
                      : segment.color,
                  } as CSSProperties
                }
              >
                <Tooltip
                  content={segmentDescription(segment)}
                  label={segmentDescription(segment)}
                  triggerClassName="flex h-full w-full items-center gap-1.5 overflow-hidden px-2 text-xs font-semibold text-white"
                >
                  {share >= ICON_MIN_SHARE ? (
                    <CategoryIcon
                      category={segment.category}
                      className="shrink-0 drop-shadow"
                    />
                  ) : null}
                  {share >= LABEL_MIN_SHARE ? (
                    <span className="truncate drop-shadow">
                      {segment.shortPosition}
                    </span>
                  ) : null}
                </Tooltip>
              </div>
            );
          })}
          {/* Headroom so "Present" doesn't sit flush against the end. */}
          <div style={{ flexGrow: headroomMs }} aria-hidden="true" />
        </div>

        {/* Year markers. Percentages are exact because the headroom is part of
            the total the bar distributes. */}
        <div className="pointer-events-none absolute inset-0">
          {markers.map((year) => (
            <span
              key={year}
              className="absolute top-0 flex h-full flex-col items-center justify-start"
              style={{ left: `${((year * MS_PER_YEAR) / totalMs) * 100}%` }}
            >
              <Tooltip
                content={yearLabel(year)}
                label={yearLabel(year)}
                triggerClassName="pointer-events-auto -mt-2.5 text-[0.6rem] text-hue-rose drop-shadow"
              >
                <BsFillFlagFill aria-hidden="true" />
              </Tooltip>
              <span className="h-full w-px bg-hue-rose/45" />
            </span>
          ))}
        </div>
      </div>

      {/*
        Legend. The old bar hid its labels below 768px and put the only copy of
        the information behind a tap-triggered tooltip; this keeps every role
        readable without interaction, at any width.
      */}
      <ul className="m-0 mt-4 grid list-none grid-cols-1 gap-x-4 gap-y-2 p-0 sm:grid-cols-2">
        {segments.map((segment) => (
          <li key={segment.key} className="flex items-start gap-2 text-xs">
            <span
              aria-hidden="true"
              className="mt-1 grid h-4 w-4 shrink-0 place-items-center rounded-sm text-[0.6rem] text-white"
              style={{ backgroundColor: segment.color }}
            >
              <CategoryIcon category={segment.category} />
            </span>
            <span className="min-w-0">
              <span className="font-semibold text-content-1">
                {segment.shortPosition}
              </span>{" "}
              <span className="text-content-3">
                · {formatRange(segment.startDate, segment.endDate)} ·{" "}
                {humanDuration(segment.ms)}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default ExperienceBar;
