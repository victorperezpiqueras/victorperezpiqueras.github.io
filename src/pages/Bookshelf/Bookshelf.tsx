import { useMemo, type CSSProperties } from "react";
import type { BookData, BookTag } from "../../models/BookData";
import { useElementWidth } from "../../shared/hooks/useElementWidth";
import { useIsTouch } from "../../shared/hooks/useMediaQuery";
import { cx } from "../../shared/lib/cx";
import ShelfBook from "./ShelfBook";
import { measureScene, type ShelfScene } from "./shelfGeometry";
import { useOpenBook } from "./useOpenBook";
import "./Bookshelf.css";

type TagStyle = {
  label: string;
  /** Colour of the board's glow. */
  glow: string;
  chip: string;
};

const TAG_STYLES: Record<BookTag, TagStyle> = {
  agilityDevops: {
    label: "Agility & DevOps",
    glow: "rgb(251 191 36 / 0.5)",
    chip: "bg-hue-amber/15 text-hue-amber ring-hue-amber/40",
  },
  software: {
    label: "Software",
    glow: "rgb(96 165 250 / 0.5)",
    chip: "bg-hue-sky/15 text-hue-sky ring-hue-sky/40",
  },
  pending: {
    label: "In Progress",
    glow: "rgb(148 163 184 / 0.45)",
    chip: "bg-surface-2 text-content-2 ring-edge-strong",
  },
};

const TAG_ORDER = Object.keys(TAG_STYLES) as BookTag[];

type ShelfProps = {
  books: BookData[];
  scene: ShelfScene;
  glow: string;
  /** Shared across every shelf so books are the same size throughout. */
  scale: number;
  /** Shared left offset, so all shelves line up as one bookcase. */
  offsetLeft: number;
  openBook: ReturnType<typeof useOpenBook>;
};

function Shelf({
  books,
  scene,
  glow,
  scale,
  offsetLeft,
  openBook,
}: ShelfProps) {
  return (
    <div
      className="shelf"
      style={
        {
          ...scene.cssVars,
          // The layout height is the *scaled* scene height, so shelves stack
          // naturally instead of needing negative margins.
          height: `${Math.round(scene.height * scale)}px`,
          "--scale": scale,
          "--scene-left": `${Math.round(offsetLeft)}px`,
          "--shelf-glow": glow,
        } as CSSProperties
      }
    >
      <div className="shelf__scene">
        <div className="shelf__stage">
          <div className="shelf__plank" aria-hidden="true">
            <div className="shelf__plank-top" />
            <div className="shelf__plank-front" />
          </div>
          <ul className="shelf__row">
            {books.map((book, index) => (
              <ShelfBook
                key={book.title}
                book={book}
                placement={scene.books[index]}
                openBook={openBook}
              />
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/**
 * The 3D bookshelf.
 *
 * Each group is a scene at its natural size, and *one* uniform scale — derived
 * from the widest group and the column's measured width — is applied to all of
 * them. That keeps every book's real-life proportions intact and keeps a thin
 * book on one shelf the same size as a thin book on another, whatever the
 * viewport. All three shelves share a left edge so they read as one bookcase.
 */
function Bookshelf({ books }: { books: BookData[] }) {
  const [containerRef, available] = useElementWidth<HTMLDivElement>();
  const openBook = useOpenBook();
  const isTouch = useIsTouch();

  const groups = useMemo(
    () =>
      TAG_ORDER.map((tag) => ({
        tag,
        style: TAG_STYLES[tag],
        books: books.filter((book) => book.tags.includes(tag)),
      }))
        .filter((group) => group.books.length > 0)
        .map((group) => ({ ...group, scene: measureScene(group.books) })),
    [books],
  );

  const widest = Math.max(1, ...groups.map((group) => group.scene.width));
  const scale = available > 0 ? Math.min(1, available / widest) : 1;
  const offsetLeft = Math.max(0, (available - widest * scale) / 2);

  return (
    <div
      ref={containerRef}
      className={cx(
        "bookshelf flex flex-col gap-5",
        openBook.usingTouch && "bookshelf--touch",
      )}
    >
      <p className="m-0 text-sm text-content-3">
        Books that shaped how I work.{" "}
        {isTouch
          ? "Tap a book to see its cover; tap it again to open the publisher\u2019s page."
          : "Hover or focus a book to open its cover; selecting one opens the publisher\u2019s page."}
      </p>

      {groups.map((group) => (
        <section key={group.tag} className="flex flex-col gap-2">
          <h3
            className={`shelf-label m-0 w-fit rounded-md px-3 py-1.5 text-base font-semibold ring-1 ring-inset ${group.style.chip}`}
          >
            {group.style.label}
            <span className="ml-2 text-xs font-normal opacity-70">
              {group.books.length}
            </span>
          </h3>
          <Shelf
            books={group.books}
            scene={group.scene}
            glow={group.style.glow}
            scale={scale}
            offsetLeft={offsetLeft}
            openBook={openBook}
          />
        </section>
      ))}
    </div>
  );
}

export default Bookshelf;
