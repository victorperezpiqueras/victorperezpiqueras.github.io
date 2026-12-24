import type { ReactNode } from "react";
import type { EducationData, EducationType } from "../src/models/AboutMeData";
import type { PortfolioData } from "../src/models/PortfolioData";
import { toCompanyGroups } from "../src/pages/AboutMe/experience";
import { badgeUrl, portraitUrl } from "../src/shared/lib/assets";
import { formatRange } from "../src/shared/lib/dates";
import award from "./images/award.png";
import bach from "./images/bach.png";
import english from "./images/english.png";
import fade from "./images/fade.png";
import flag from "./images/flag.svg";
import github from "./images/github.png";
import gmail from "./images/gmail.png";
import linkedin from "./images/linkedin.png";
import master from "./images/master.png";
import phd from "./images/phd.png";

const EDUCATION_ICONS: Record<EducationType, string> = { bach, master, phd };

/** The website's paragraphs start with an emoji. */
const withoutEmoji = (text: string) => text.replace(/^[^\p{L}]+/u, "");

/** `https://github.com/user` → `user`. */
const userName = (url: string) => url.split("/").filter(Boolean).at(-1);

const degreeTitle = ({ course, shortEntity, honours }: EducationData) =>
  `${course}, ${shortEntity}${honours ? ` – ${honours} honours` : ""}`;

function Section({
  title,
  className,
  children,
}: {
  title: string;
  className: string;
  children: ReactNode;
}) {
  return (
    <section className={className}>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

/** A line with an icon on the rail and an optional date on the right. */
function Row({
  icons,
  title,
  date,
}: {
  icons: string[];
  title: string;
  date?: string;
}) {
  return (
    <li className="row">
      <span className={icons.length > 1 ? "icons stacked" : "icons"}>
        {icons.map((icon) => (
          <img key={icon} src={icon} alt="" />
        ))}
      </span>
      <span>{title}</span>
      <span className="date">{date}</span>
    </li>
  );
}

/** The CV as an A4 page. `generate.ts` prints it to PDF. */
export function Cv({ data }: { data: PortfolioData }) {
  const { header, aboutMe, achievements, cv } = data;
  const { email } = aboutMe.contactInfo;
  const jobs = toCompanyGroups(aboutMe.experience).flatMap((group) =>
    group.roles
      .filter((role) => role.category !== "internship")
      .map((role) => ({ ...role, company: group.company })),
  );

  return (
    <main className="cv">
      <header>
        <div className="banner">
          <h1>{header.name}</h1>
          <p>{header.title}</p>
        </div>
        <div className="portrait">
          <img src={portraitUrl(header.portrait)} alt="" />
          <img src={fade} alt="" className="fade" />
        </div>
        <address>
          <a href={`mailto:${email}`}>
            <img src={gmail} alt="" />
            {email}
          </a>
          <a href={header.profiles.github} className="profile">
            <img src={github} alt="" className="github" />
            <span>@{userName(header.profiles.github)}</span>
          </a>
          <a href={header.profiles.linkedin} className="profile">
            <img src={linkedin} alt="" />
            <span>{userName(header.profiles.linkedin)}</span>
          </a>
        </address>
      </header>

      <Section title={aboutMe.sectionTitles.introduction} className="about">
        <p>{aboutMe.aboutTexts.map(withoutEmoji).join(" ")}</p>
      </Section>

      <Section title={aboutMe.sectionTitles.experience} className="experience">
        <ol className="rail">
          {jobs.map((job) => (
            <li key={job.startDate}>
              <img src={flag} alt="" />
              <h3>
                {job.position}
                <span className="date">
                  {formatRange(job.startDate, job.endDate)}
                </span>
              </h3>
              <p className="company">{job.company}</p>
              <ul>
                {(job.cvHighlights ?? job.highlights).map((highlight) => (
                  <li key={highlight}>{highlight}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </Section>

      <div className="columns">
        <div>
          <Section title={cv.sectionTitles.hardSkills} className="hard-skills">
            <ul>
              {cv.hardSkills.map(({ area, items }) => (
                <li key={area}>
                  <strong>{area}:</strong> {items}
                </li>
              ))}
            </ul>
          </Section>
          <Section title={cv.sectionTitles.softSkills} className="soft-skills">
            <ul>
              {cv.softSkills.map((skill) => (
                <li key={skill}>{skill}</li>
              ))}
            </ul>
          </Section>
        </div>

        <div className="rail">
          <Section
            title={cv.sectionTitles.certifications}
            className="certifications"
          >
            <ul>
              {header.badgeStacks.map((stack) => (
                <Row
                  key={stack.label}
                  // Only two fit on the rail, and the last ones are the highest.
                  icons={stack.badges.slice(-2).map(({ img }) => badgeUrl(img))}
                  title={stack.cvTitle}
                />
              ))}
              {aboutMe.languages.map(({ language, cvTitle }) =>
                cvTitle ? (
                  <Row key={language} icons={[english]} title={cvTitle} />
                ) : null,
              )}
            </ul>
          </Section>
          <Section
            title={aboutMe.sectionTitles.education}
            className="education"
          >
            <ul>
              {[...aboutMe.education].reverse().map((item) => (
                <Row
                  key={item.type}
                  icons={[EDUCATION_ICONS[item.type]]}
                  title={degreeTitle(item)}
                  date={`${item.startDate} – ${item.endDate}`}
                />
              ))}
            </ul>
          </Section>
          <Section
            title={cv.sectionTitles.achievements}
            className="achievements"
          >
            <ul>
              {[...achievements]
                .reverse()
                .map(({ cv }) =>
                  cv ? (
                    <Row
                      key={cv.title}
                      icons={[award]}
                      title={cv.title}
                      date={cv.year}
                    />
                  ) : null,
                )}
            </ul>
          </Section>
        </div>
      </div>
    </main>
  );
}
