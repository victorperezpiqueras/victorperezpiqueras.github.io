import type { CSSProperties, MouseEvent } from "react";
import { DEFAULT_BOOK_DEPTH, type BookData } from "../../../models/BookData";
import { trackLink } from "../../../shared/lib/analytics";
import { bookCoverUrl } from "../../../shared/lib/assets";
import { cx } from "../../../shared/lib/cx";
import "./Book.css";

type BookProps = {
  book: BookData;
  /** The visitor is touching the screen, so the first tap shows the cover. */
  usingTouch: boolean;
  /** A tap has already shown the cover of this book. */
  revealed: boolean;
  onReveal: (title: string) => void;
};

/**
 * The whole book is one link now. Previously only the (mostly hidden) cover face
 * was an anchor, so clicking a spine — the part you actually see — did nothing.
 */
function Book({ book, usingTouch, revealed, onReveal }: BookProps) {
  const { spine } = book;

  const onClick = (event: MouseEvent) => {
    // `detail` is 0 when a keyboard, not a tap, activates the link.
    if (usingTouch && !revealed && event.detail > 0) {
      event.preventDefault();
      onReveal(book.title);
      return;
    }
    trackLink(book.link, "bookshelf");
  };

  return (
    <li
      className={cx("book", revealed && "book--revealed")}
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
        onClick={onClick}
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
