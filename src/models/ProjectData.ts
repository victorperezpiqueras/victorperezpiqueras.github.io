export type ProjectData = {
  title: string;
  /** True to label the project as featured and highlight its card. */
  featured?: boolean;
  description: string;
  /** Empty for projects with nothing public to link to. */
  link: string;
  /** True when `link` points somewhere other than a source repository. */
  isNotRepo?: boolean;
  /** Basename in assets/projectsDemos — a `.webp` still and a `.mp4` capture. */
  demoFile: string;
  /** True when the project has a `.mp4` capture. */
  hasDemo?: boolean;
  /** Core technologies, always shown. */
  tags: string[];
  /** Other technologies, shown on request. */
  extraTags?: string[];
};
