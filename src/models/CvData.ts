/** Content that only the CV shows. */
export type CvData = {
  sectionTitles: {
    hardSkills: string;
    softSkills: string;
    certifications: string;
    achievements: string;
  };
  hardSkills: { area: string; items: string }[];
  softSkills: string[];
};
