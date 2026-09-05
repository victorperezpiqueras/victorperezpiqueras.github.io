import type { LanguagesData } from "../../../models/AboutMeData";
import { Card, CardBody, CardHeader } from "../../../shared/ui/Card";
import { StarRating } from "../../../shared/ui/StarRating";

export function LanguagesCard({ languages }: { languages: LanguagesData[] }) {
  return (
    <Card>
      <CardHeader title="Languages" icon="🗣️" />
      <CardBody>
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
          {languages.map((lang) => (
            <li
              key={lang.language}
              className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1"
            >
              <span className="min-w-0">
                <span className="text-sm font-semibold text-content-1">
                  {lang.language}
                </span>
                <span className="ml-2 text-sm text-content-3">
                  {lang.description}
                </span>
              </span>
              <StarRating value={lang.level} />
            </li>
          ))}
        </ul>
      </CardBody>
    </Card>
  );
}
