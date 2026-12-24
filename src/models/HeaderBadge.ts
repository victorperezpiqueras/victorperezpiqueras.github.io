export type HeaderBadge = {
  img: string;
  url: string;
  /** Accessible name for the credential, e.g. "Professional Scrum Master I". */
  label: string;
};

export type HeaderBadgesStack = {
  /** Group name, e.g. "AWS certifications". */
  label: string;
  /** The group in one line, for the CV. */
  cvTitle: string;
  badges: HeaderBadge[];
};
