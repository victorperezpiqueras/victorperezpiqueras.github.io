/** The physical book, as its publisher lists it. */
export type BookSize = {
  heightMm: number;
  /** Width of the cover. */
  widthMm: number;
  /** Decides how thick the book is. */
  pages: number;
};

export type Spine = {
  text: string;
  /** CSS colour of the spine face. */
  background: string;
  /** CSS colour of the text. */
  color: string;
  /** CSS colour of the text's shadow, for text that needs more contrast. */
  shadow?: string;
  /** CSS font family. */
  font: string;
  fontWeight?: string;
  /** Percentage of the book's height. */
  fontSize: number;
  /** Where the text starts, as a percentage of the height from the top. */
  start: number;
};

/** Shelf group a book belongs to. */
export type BookTag = "agilityDevops" | "software" | "pending";

export type BookData = {
  title: string;
  link: string;
  tags: BookTag[];
  /** File name in `src/assets/bookCovers/`. */
  cover: string;
  size: BookSize;
  spine: Spine;
};
