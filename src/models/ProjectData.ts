export type ProjectData = {
  title: string;
  description: string;
  /** Empty for projects with nothing public to link to. */
  link: string;
  /** True when `link` points somewhere other than a source repository. */
  isNotRepo?: boolean;
  /** Basename in assets/projectsDemos — a `.png` still and a `.gif` capture. */
  demoFile: string;
  tags: string[];
};
