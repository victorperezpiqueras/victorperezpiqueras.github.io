import type { AboutMeData } from "../../models/AboutMeData";
import { Card, CardBody, CardHeader } from "../../shared/ui/Card";
import ExperienceBar from "./ExperienceBar/ExperienceBar";
import { AboutTextCard } from "./cards/AboutTextCard";
import { ContactCard } from "./cards/ContactCard";
import { EducationCard } from "./cards/EducationCard";
import { ExperienceCard } from "./cards/ExperienceCard";
import { LanguagesCard } from "./cards/LanguagesCard";

/**
 * Two-column-on-desktop, single-column-on-mobile layout.
 *
 * The column wrappers are `display: contents` below `lg`, so on a phone every
 * card is a direct child of one grid and can be ordered independently of which
 * desktop column it belongs to — the experience bar and job history come right
 * after the intro instead of being pushed below education and languages.
 *
 * (The previous markup was `flex flex-row xs:flex-wrap lg:flex-nowrap` with
 * `basis-100` on the columns, which is not a Tailwind class, so the halves were
 * never actually sized.)
 */
function AboutMe({ aboutData }: { aboutData: AboutMeData }) {
  const { sectionTitles } = aboutData;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:items-start">
      <div className="contents lg:flex lg:flex-col lg:gap-5">
        <div className="order-1 lg:order-none">
          <AboutTextCard
            title={sectionTitles.introduction}
            paragraphs={aboutData.aboutTexts}
          />
        </div>
        <div className="order-4 lg:order-none">
          <EducationCard
            title={sectionTitles.education}
            education={aboutData.education}
          />
        </div>
        <div className="order-5 lg:order-none">
          <LanguagesCard languages={aboutData.languages} />
        </div>
        <div className="order-6 lg:order-none">
          <ContactCard contactInfo={aboutData.contactInfo} />
        </div>
      </div>

      <div className="contents lg:flex lg:flex-col lg:gap-5">
        <div className="order-2 lg:order-none">
          <Card>
            <CardHeader title="My progress" icon="🚩" />
            <CardBody>
              <ExperienceBar experiences={aboutData.experience} />
            </CardBody>
          </Card>
        </div>
        <div className="order-3 lg:order-none">
          <ExperienceCard
            title={sectionTitles.experience}
            experience={aboutData.experience}
          />
        </div>
      </div>
    </div>
  );
}

export default AboutMe;
