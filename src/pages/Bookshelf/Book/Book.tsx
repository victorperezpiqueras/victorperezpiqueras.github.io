import type { CSSProperties } from "react";
import type { BookData } from "../../../models/BookData";
import { bookCoverUrl } from "../../../shared/lib/assets";
import { cx } from "../../../shared/lib/cx";
import { bookVolume, DEPTH_SHIFT } from "./bookGeometry";
import "./Book.css";

type BookProps = {
  book: BookData;
  /** Turned so that its cover faces the reader. */
  open: boolean;
};

/** One 3D book, drawn only from its data. It knows nothing about the shelf. */
function Book({ book, open }: BookProps) {
  const { spine } = book;
  const { height, depth, thickness } = bookVolume(book.size);

  return (
    <span
      className={cx("book", open && "book--open")}
      style={
        {
          "--book-h": `${height}px`,
          "--spine-w": `${thickness}px`,
          "--book-depth": `${depth}px`,
          "--depth-x": DEPTH_SHIFT.x,
          "--depth-y": DEPTH_SHIFT.y,
        } as CSSProperties
      }
    >
      <span
        className="book__face book__spine"
        style={{ background: spine.background }}
      >
        <span
          className="book__spine-title"
          style={{
            top: `${spine.start}%`,
            fontSize: `calc(var(--book-h) * ${spine.fontSize / 100})`,
            fontFamily: spine.font,
            fontWeight: spine.fontWeight,
            color: spine.color,
            textShadow: spine.shadow && `0.07em 0.07em ${spine.shadow}`,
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
    </span>
  );
}

export default Book;
