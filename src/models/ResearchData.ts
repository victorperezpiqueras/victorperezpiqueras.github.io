export type ResearchType = "conference" | "journal" | "thesis";

export type ResearchData = {
  title: string;
  authors: string;
  conferenceJournalTitle: string;
  year: string;
  url?: string;
  type: ResearchType;
  /** Unpublished entries are hidden from the site. */
  published: boolean;
};
