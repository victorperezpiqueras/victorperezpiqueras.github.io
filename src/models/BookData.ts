export type Spine = {
  text: string;
  /** CSS colour of the spine face. */
  color: string;
  /** CSS length — this is the book's real-world thickness. */
  width: string;
  fontSize: string;
  fontFamily: string;
  textColor: string;
  fontWeight?: string;
  textShadow: string;
  marginTitle: string;
  marginTop: string;
};

/** Shelf group a book belongs to. */
export type BookTag = "agilityDevops" | "software" | "pending";

export type BookData = {
  title: string;
  cover: string;
  /** CSS length — the book's real-world height. */
  height: string;
  /**
   * CSS length — front-to-back depth (i.e. cover width). Optional; books
   * without one use `DEFAULT_BOOK_DEPTH`. Set it to make a book's proportions
   * match the physical copy more closely.
   */
  depth?: string;
  spine: Spine;
  link: string;
  tags: BookTag[];
};

/** Applied when a book declares no `depth`. */
export const DEFAULT_BOOK_DEPTH = "190px";
