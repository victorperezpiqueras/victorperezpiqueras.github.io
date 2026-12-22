import type { CSSProperties } from "react";
import { DEFAULT_BOOK_DEPTH, type BookData } from "../../../models/BookData";
import { trackLink } from "../../../shared/lib/analytics";
import { bookCoverUrl } from "../../../shared/lib/assets";
import "./Book.css";

/**
 * The whole book is one link now. Previously only the (mostly hidden) cover face
 * was an anchor, so clicking a spine — the part you actually see — did nothing.
 */
function Book({ book }: { book: BookData }) {
  const { spine } = book;

  return (
    <li
      className="book"
      style={
        {
          "--book-h": book.height,
          "--spine-w": spine.width,
          "--book-depth": book.depth ?? DEFAULT_BOOK_DEPTH,
        } as CSSProperties
      }
    >
      <a
        className="book__link"
        href={book.link}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={book.title}
        title={book.title}
        onClick={() => trackLink(book.link, "bookshelf")}
      >
        <span
          className="book__face book__spine"
          style={{ background: spine.color }}
        >
          <span
            className="book__spine-title"
            style={{
              fontSize: spine.fontSize,
              fontFamily: spine.fontFamily,
              color: spine.textColor,
              fontWeight: spine.fontWeight,
              textShadow: spine.textShadow,
              margin: spine.marginTitle,
              marginTop: spine.marginTop,
            }}
          >
            {spine.text}
          </span>
        </span>

        <span
          className="book__face book__cover"
          style={{ backgroundImage: `url(${bookCoverUrl(book.cover)})` }}
        />
        <span className="book__face book__top" />
        <span className="book__face book__bot" />
      </a>
    </li>
  );
}

export default Book;
