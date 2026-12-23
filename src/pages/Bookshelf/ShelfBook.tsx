import type { CSSProperties, MouseEvent, PointerEvent } from "react";
import type { BookData } from "../../models/BookData";
import { trackLink } from "../../shared/lib/analytics";
import { cx } from "../../shared/lib/cx";
import Book from "./Book/Book";
import type { ShelfScene } from "./shelfGeometry";
import type { useOpenBook } from "./useOpenBook";

type ShelfBookProps = {
  book: BookData;
  placement: ShelfScene["books"][number];
  openBook: ReturnType<typeof useOpenBook>;
};

/** A book on the shelf: its link, and the area that opens it. */
function ShelfBook({ book, placement, openBook }: ShelfBookProps) {
  const { title, link } = book;
  const isOpen = openBook.openTitle === title;

  // Touch opens books in `onClick`: a finger that scrolls also enters them.
  const onPointerEnter = (event: PointerEvent) => {
    if (event.pointerType !== "touch") openBook.open(title);
  };
  const onPointerLeave = (event: PointerEvent) => {
    if (event.pointerType !== "touch") openBook.close(title);
  };

  const onClick = (event: MouseEvent) => {
    // `detail` is 0 when a keyboard, not a tap, activates the link.
    if (openBook.usingTouch && !isOpen && event.detail > 0) {
      event.preventDefault();
      openBook.open(title);
      return;
    }
    trackLink(link, "bookshelf");
  };

  return (
    <li
      className="shelf__item"
      style={
        {
          "--open-shift": `${placement.openShift}px`,
          "--book-side": `${placement.side}px`,
        } as CSSProperties
      }
    >
      <a
        className={cx("shelf__link", isOpen && "shelf__link--open")}
        href={link}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={title}
        title={title}
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
        onFocus={(event) => {
          if (event.currentTarget.matches(":focus-visible"))
            openBook.open(title);
        }}
        onBlur={() => openBook.close(title)}
        onClick={onClick}
      >
        <Book book={book} open={isOpen} />
      </a>
    </li>
  );
}

export default ShelfBook;
