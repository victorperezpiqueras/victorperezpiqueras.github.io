import { useMemo } from "react";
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
import { cx } from "../../../shared/lib/cx";
import { Tooltip } from "../../../shared/ui/Tooltip";
import {
  barTotalMs,
  experienceMs,
  toBarSegments,
  toChronologicalRoles,
  yearMarkers,
  yearStep,
  type BarSegment,
} from "../experience";
import "./ExperienceBar.css";

const CATEGORY_ICONS: Record<ExperienceCategory, typeof FaCode> = {
  dev: FaCode,
  internship: IoMdSchool,
  rdi: ImLab,
};

/** Below this share of the bar a segment is too narrow for a text label. */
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

/** Width of the fade between two segments, centred on their seam. */
const FADE_WIDTH = "1.5rem";

/**
 * The colours of every segment as a single gradient, so each fade can span its
 * seam. Next to a segment narrower than the fade, that side of it is shorter.
 */
function segmentsGradient(segments: BarSegment[], experience: number) {
  let start = 0;
  const stops = segments.flatMap(({ color, ms }, index) => {
    const width = (ms / experience) * 100;
    const end = start + width;
    const halfFade = `min(${FADE_WIDTH} / 2, ${width / 2}%)`;
    const from = index === 0 ? "0%" : `calc(${start}% + ${halfFade})`;
    const to =
      index === segments.length - 1 ? "100%" : `calc(${end}% - ${halfFade})`;
    start = end;
    return [`${color} ${from}`, `${color} ${to}`];
  });
  return `linear-gradient(90deg, ${stops.join(", ")})`;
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
  const { segments, experience, totalMs, markers } = useMemo(() => {
    const list = toBarSegments(toChronologicalRoles(experiences));
    const accumulated = experienceMs(list);
    const step = yearStep(accumulated);
    return {
      segments: list,
      experience: accumulated,
      totalMs: barTotalMs(accumulated, step),
      markers: yearMarkers(accumulated, step),
    };
  }, [experiences]);

  return (
    <div>
      <div className="relative">
        <div className="flex h-9 w-full overflow-hidden rounded-full bg-surface-2 ring-1 ring-edge-subtle ring-inset">
          <div
            className="experience-bar__segments flex min-w-0 basis-0"
            style={{
              flexGrow: experience,
              background: segmentsGradient(segments, experience),
            }}
          >
            {segments.map((segment) => {
              const hasLabel = segment.ms / totalMs >= LABEL_MIN_SHARE;
              return (
                <div
                  key={segment.key}
                  className="experience-bar__segment"
                  style={{ flexGrow: segment.ms }}
                >
                  <Tooltip
                    content={segmentDescription(segment)}
                    label={segmentDescription(segment)}
                    triggerClassName={cx(
                      "flex h-full w-full items-center gap-1.5 overflow-hidden text-xs font-semibold text-white",
                      hasLabel ? "px-2" : "justify-center px-px",
                    )}
                  >
                    {/* Without a label the icon can shrink, so that it stays
                        whole in the narrowest segments. */}
                    <CategoryIcon
                      category={segment.category}
                      className={cx("drop-shadow", hasLabel && "shrink-0")}
                    />
                    {hasLabel ? (
                      <span className="truncate drop-shadow">
                        {segment.shortPosition}
                      </span>
                    ) : null}
                  </Tooltip>
                </div>
              );
            })}
          </div>
          {/* Headroom so "Present" doesn't sit flush against the end. */}
          <div style={{ flexGrow: totalMs - experience }} aria-hidden="true" />
        </div>

        {/* Year markers. Percentages are exact because the headroom is part of
            the total the bar distributes. */}
        <div className="pointer-events-none absolute inset-0">
          {markers.map((year) => (
            <span
              key={year}
              className="absolute inset-y-0"
              style={{ left: `${((year * MS_PER_YEAR) / totalMs) * 100}%` }}
            >
              {/* The icon's pole is centred at 2.5/16 of its width. */}
              <Tooltip
                content={yearLabel(year)}
                label={yearLabel(year)}
                triggerClassName="pointer-events-auto absolute -top-2.5 w-max -translate-x-[15.625%] text-[0.6rem] text-hue-rose drop-shadow"
              >
                <BsFillFlagFill aria-hidden="true" />
              </Tooltip>
              <span className="absolute inset-y-0 w-px -translate-x-1/2 bg-hue-rose/45" />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export default ExperienceBar;
