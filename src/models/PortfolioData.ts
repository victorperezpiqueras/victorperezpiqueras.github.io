import type { AboutMeData } from "./AboutMeData";
import type { AchievementData } from "./AchievementsData";
import type { BookData, BookshelfRepoData } from "./BookData";
import type { CvData } from "./CvData";
import type { HeaderBadgesStack } from "./HeaderBadge";
import type { ProjectData } from "./ProjectData";
import type { ResearchData } from "./ResearchData";

export type HeaderData = {
  name: string;
  title: string;
  /** Filename inside src/assets. */
  portrait: string;
  profiles: { linkedin: string; github: string; orcid: string };
  badgeStacks: HeaderBadgesStack[];
};

export type PortfolioData = {
  header: HeaderData;
  aboutMe: AboutMeData;
  projects: ProjectData[];
  achievements: AchievementData[];
  library: BookData[];
  bookshelfRepo: BookshelfRepoData;
  /** Filename inside src/assets, e.g. "cv.pdf". `npm run cv` generates it. */
  resume: string;
  researches: ResearchData[];
  cv: CvData;
};
