import type { Book } from "bookshelf-3d";

/** Shelf group a book belongs to. */
export type BookTag = "agilityDevops" | "software" | "pending";

/** `cover` is a file name in `src/assets/bookCovers/`. */
export type BookData = Book & { tags: BookTag[] };

/** The repository of the library that draws the shelves. */
export type BookshelfRepoData = {
  title: string;
  description: string;
  url: string;
};
