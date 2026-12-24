export type AchievementData = {
  title: string;
  image: string;
  url?: string;
  /** One-line version for the CV. Achievements without it are left out. */
  cv?: { title: string; year: string };
};
