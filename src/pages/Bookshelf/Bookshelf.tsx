import { useMemo } from "react";
import "bookshelf-3d";
import type { BookVisitEvent, Shelf } from "bookshelf-3d";
import type {} from "bookshelf-3d/react";
import type {
  BookData,
  BookshelfRepoData,
  BookTag,
} from "../../models/BookData";
import { trackLink } from "../../shared/lib/analytics";
import { bookCoverUrl } from "../../shared/lib/assets";
import RepoCard from "./RepoCard";
import "./Bookshelf.css";

type TagStyle = {
  label: string;
  /** Colour of the title and of the light around the board. */
  glow: string;
};

const TAG_STYLES: Record<BookTag, TagStyle> = {
  agilityDevops: {
    label: "Product & Delivery",
    glow: "var(--color-hue-amber)",
  },
  software: {
    label: "Software",
    glow: "var(--color-hue-sky)",
  },
  pending: {
    label: "In Progress",
    glow: "var(--color-content-2)",
  },
};

const TAG_ORDER = Object.keys(TAG_STYLES) as BookTag[];

/** How the books stand and move: angles in degrees, time in milliseconds. */
const BOOK_SETTINGS = {
  /** Lean of the closed books, to the left. */
  lean: 15,
  /** Lean of the open book, to the left. */
  "open-lean": 4,
  /** Turn of the open book; at 90 its cover faces the reader. */
  "open-turn": 90,
  /** Time that a book takes to open or close. */
  "turn-ms": 1680,
};

const reportVisit = ({ detail }: BookVisitEvent) =>
  trackLink(detail.book.link, "bookshelf");

/** Groups the books by topic, on the shelves that the library draws. */
function Bookshelf({
  books,
  repo,
}: {
  books: BookData[];
  repo: BookshelfRepoData;
}) {
  const shelves = useMemo<Shelf[]>(
    () =>
      TAG_ORDER.map((tag) => ({
        ...TAG_STYLES[tag],
        books: books
          .filter((book) => book.tags.includes(tag))
          .map((book) => ({ ...book, cover: bookCoverUrl(book.cover) })),
      })),
    [books],
  );

  return (
    <>
      <book-shelf
        shelves={shelves}
        {...BOOK_SETTINGS}
        onbook-visit={reportVisit}
      />
      <RepoCard repo={repo} />
    </>
  );
}

export default Bookshelf;
