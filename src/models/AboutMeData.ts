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
  description: string;
  labels: string[];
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
  /** 0–5, halves allowed. */
  level: number;
};

export type EducationType = "bach" | "master" | "phd";

export type EducationData = {
  course: string;
  entity: string;
  description: string;
  /** Year only, e.g. "2016". */
  startDate: string;
  endDate: string;
  type: EducationType;
};

export type AboutMeData = {
  contactInfo: ContactInfoData;
  aboutTexts: string[];
  experience: ExperienceData[];
  languages: LanguagesData[];
  education: EducationData[];
};
