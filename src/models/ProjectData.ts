export type ProjectData = {
  title: string;
  /** True to list the project before the others and label it as featured. */
  featured?: boolean;
  description: string;
  /** Empty for projects with nothing public to link to. */
  link: string;
  /** True when `link` points somewhere other than a source repository. */
  isNotRepo?: boolean;
  /** Basename in assets/projectsDemos — a `.png` still and a `.mp4` capture. */
  demoFile: string;
  /** True when the project has a `.mp4` capture. */
  hasDemo?: boolean;
  tags: string[];
};
