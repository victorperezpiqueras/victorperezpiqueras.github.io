import { FaAward, FaGraduationCap, FaUserGraduate } from "react-icons/fa";
import type { EducationData, EducationType } from "../../../models/AboutMeData";
import { formatRange } from "../../../shared/lib/dates";
import { Card, CardBody, CardHeader } from "../../../shared/ui/Card";
import {
  Timeline,
  TimelineBody,
  TimelineItem,
  TimelineMeta,
  TimelineTitle,
} from "../../../shared/ui/Timeline";

const ICONS: Record<EducationType, typeof FaAward> = {
  bach: FaGraduationCap,
  master: FaUserGraduate,
  phd: FaAward,
};

export function EducationCard({ education }: { education: EducationData[] }) {
  // Most recent first, without mutating the source array.
  const items = [...education].reverse();

  return (
    <Card>
      <CardHeader title="Education" icon="🎓" />
      <CardBody>
        <Timeline>
          {items.map((item) => {
            const Icon = ICONS[item.type] ?? FaGraduationCap;
            return (
              <TimelineItem key={item.course} icon={<Icon size={15} />}>
                <TimelineTitle>{item.course}</TimelineTitle>
                <TimelineMeta>
                  <span className="font-medium text-content-2">
                    {item.entity}
                  </span>
                  <span>
                    {formatRange(item.startDate, item.endDate, false)}
                  </span>
                </TimelineMeta>
                <TimelineBody>{item.description}</TimelineBody>
              </TimelineItem>
            );
          })}
        </Timeline>
      </CardBody>
    </Card>
  );
}
