import type { AboutMeData } from "./AboutMeData";
import type { AchievementData } from "./AchievementsData";
import type { BookData } from "./BookData";
import type { HeaderBadgesStack } from "./HeaderBadge";
import type { ProjectData } from "./ProjectData";
import type { ResearchData } from "./ResearchData";

export type HeaderData = {
  name: string;
  title: string;
  badgeStacks: HeaderBadgesStack[];
};

export type PortfolioData = {
  header: HeaderData;
  aboutMe: AboutMeData;
  projects: ProjectData[];
  achievements: AchievementData[];
  library: BookData[];
  /** Filename inside src/assets, e.g. "cv.pdf". */
  resume: string;
  researches: ResearchData[];
};
