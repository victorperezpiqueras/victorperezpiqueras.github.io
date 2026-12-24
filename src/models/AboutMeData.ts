/** Icon family shown on the experience timeline. */
export type ExperienceType = "dev" | "rdi";

/** Icon shown inside the experience bar segment. */
export type ExperienceCategory = "dev" | "internship" | "rdi";

export type SingleExperienceData = {
  /** ISO date, e.g. "2019-06-01". */
  startDate: string;
  /** ISO date, or "" while the role is ongoing. */
  endDate: string;
  position: string;
  /** Compact label for the experience bar. */
  shortPosition: string;
  highlights: string[];
  /** Shorter version for the CV, when `highlights` don't fit on its page. */
  cvHighlights?: string[];
  /** Core technologies, always shown. */
  labels: string[];
  /** Other technologies, shown on request. */
  extraLabels?: string[];
  /** Segment colour in the experience bar. */
  color: string;
  type: ExperienceType;
  category: ExperienceCategory;
};

export type ExperienceData = {
  company: string;
  experiences: SingleExperienceData[];
};

export type ContactInfoData = { email: string };

export type LanguagesData = {
  language: string;
  description: string;
  /** Certificate listed in the CV. */
  cvTitle?: string;
  /** 0–5, halves allowed. */
  level: number;
};

export type EducationType = "bach" | "master" | "phd";

export type EducationData = {
  course: string;
  entity: string;
  /** Abbreviation for the CV. */
  shortEntity: string;
  description: string;
  /** Number of distinctions with honours. */
  honours?: number;
  /** Year only, e.g. "2016". */
  startDate: string;
  endDate: string;
  type: EducationType;
};

export type AboutMeData = {
  sectionTitles: {
    introduction: string;
    experience: string;
    education: string;
  };
  contactInfo: ContactInfoData;
  aboutTexts: string[];
  experience: ExperienceData[];
  languages: LanguagesData[];
  education: EducationData[];
};
