/**
 * Asset URL helpers.
 *
 * Vite needs the `new URL(<template literal>, import.meta.url)` form to be
 * written literally at the call site to emit the files, so each folder gets its
 * own tiny helper instead of one generic `assetUrl(path)`.
 */

export const techIconUrl = (tech: string) =>
  new URL(`../../assets/techIcons/${tech}.png`, import.meta.url).href;

export const badgeUrl = (file: string) =>
  new URL(`../../assets/stackedBadges/${file}`, import.meta.url).href;

export const achievementUrl = (file: string) =>
  new URL(`../../assets/achievements/${file}`, import.meta.url).href;

export const bookCoverUrl = (file: string) =>
  new URL(`../../assets/bookCovers/${file}`, import.meta.url).href;

export const projectStillUrl = (demoFile: string) =>
  new URL(`../../assets/projectsDemos/${demoFile}.png`, import.meta.url).href;

export const projectAnimationUrl = (demoFile: string) =>
  new URL(`../../assets/projectsDemos/${demoFile}.gif`, import.meta.url).href;

export const cvUrl = (file: string) =>
  new URL(`../../assets/${file}`, import.meta.url).href;
