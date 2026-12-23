import { FiExternalLink } from "react-icons/fi";
import type { ResearchData, ResearchType } from "../../models/ResearchData";
import { Card } from "../../shared/ui/Card";
import { Chip, type ChipTone } from "../../shared/ui/Chip";
import { ExternalLink } from "../../shared/ui/ExternalLink";

const TYPE_TONE: Record<ResearchType, ChipTone> = {
  journal: "violet",
  conference: "accent",
  thesis: "sky",
};

const titleCase = (value: string) =>
  value.charAt(0).toUpperCase() + value.slice(1);

function ResearchItem({ research }: { research: ResearchData }) {
  return (
    <Card
      interactive={Boolean(research.url)}
      className="isolate w-full overflow-hidden"
    >
      <div className="flex items-start gap-3 p-4 sm:p-5">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <h3 className="m-0 text-base font-semibold text-content-1">
            <ExternalLink
              href={research.url}
              track="research"
              fallbackAs="span"
              className="text-content-1 after:absolute after:inset-0 after:content-[''] hover:text-accent-300"
            >
              {research.title}
            </ExternalLink>
          </h3>

          <p className="m-0 text-sm text-content-3 italic">
            {research.authors}
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <Chip tone={TYPE_TONE[research.type] ?? "neutral"}>
              {titleCase(research.type)}
            </Chip>
            <span className="min-w-0 text-sm text-content-2">
              {research.conferenceJournalTitle}
            </span>
            {/* The year was in the data but never shown. */}
            <span className="text-sm text-content-3 tabular-nums">
              {research.year}
            </span>
          </div>
        </div>

        {research.url ? (
          <FiExternalLink
            aria-hidden="true"
            className="mt-1 shrink-0 text-accent-400"
          />
        ) : null}
      </div>
    </Card>
  );
}

export default ResearchItem;
