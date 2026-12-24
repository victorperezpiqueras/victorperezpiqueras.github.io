import { FaCode } from "react-icons/fa";
import { SlChemistry } from "react-icons/sl";
import type {
  ExperienceData,
  ExperienceType,
} from "../../../models/AboutMeData";
import {
  durationMs,
  formatRange,
  humanDuration,
} from "../../../shared/lib/dates";
import { Card, CardBody, CardHeader } from "../../../shared/ui/Card";
import { TechBadgeList } from "../../../shared/ui/TechBadge";
import {
  Timeline,
  TimelineBody,
  TimelineItem,
  TimelineMeta,
  TimelineTitle,
} from "../../../shared/ui/Timeline";
import { toCompanyGroups } from "../experience";

const ICONS: Record<ExperienceType, typeof FaCode> = {
  dev: FaCode,
  rdi: SlChemistry,
};

export function ExperienceCard({
  title,
  experience,
}: {
  title: string;
  experience: ExperienceData[];
}) {
  const groups = toCompanyGroups(experience);

  return (
    <Card>
      <CardHeader title={title} icon="💼" />
      <CardBody>
        <Timeline>
          {groups.flatMap((group) =>
            group.roles.map((role, index) => {
              const Icon = ICONS[role.type] ?? FaCode;
              const hasSeveralRoles = group.roles.length > 1;
              return (
                <TimelineItem
                  key={`${group.key}-${role.startDate}`}
                  icon={<Icon size={14} />}
                >
                  {hasSeveralRoles && index === 0 ? (
                    <p className="m-0 text-sm font-medium text-content-2">
                      {group.company}
                    </p>
                  ) : null}
                  <TimelineTitle>{role.position}</TimelineTitle>
                  <TimelineMeta>
                    {hasSeveralRoles ? null : (
                      <span className="font-medium text-content-2">
                        {group.company}
                      </span>
                    )}
                    <span>
                      {formatRange(role.startDate, role.endDate)} ·{" "}
                      {humanDuration(durationMs(role.startDate, role.endDate))}
                    </span>
                  </TimelineMeta>
                  <TimelineBody className="flex flex-col gap-2.5">
                    <ul
                      aria-label="Highlights"
                      className="m-0 flex list-disc flex-col gap-1 pl-4"
                    >
                      {role.highlights.map((highlight) => (
                        <li key={highlight}>{highlight}</li>
                      ))}
                    </ul>
                    <TechBadgeList
                      tags={role.labels}
                      extraTags={role.extraLabels}
                    />
                  </TimelineBody>
                </TimelineItem>
              );
            }),
          )}
        </Timeline>
      </CardBody>
    </Card>
  );
}
