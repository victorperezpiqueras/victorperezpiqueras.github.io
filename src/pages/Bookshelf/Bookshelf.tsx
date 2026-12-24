import { useMemo } from "react";
import "bookshelf-3d";
import type { BookVisitEvent, Shelf } from "bookshelf-3d";
import type {} from "bookshelf-3d/react";
import type { BookData, BookTag } from "../../models/BookData";
import { trackLink } from "../../shared/lib/analytics";
import { bookCoverUrl } from "../../shared/lib/assets";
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

const reportVisit = ({ detail }: BookVisitEvent) =>
  trackLink(detail.book.link, "bookshelf");

/** Groups the books by topic, on the shelves that the library draws. */
function Bookshelf({ books }: { books: BookData[] }) {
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

  return <book-shelf shelves={shelves} onbook-visit={reportVisit} />;
}

export default Bookshelf;
