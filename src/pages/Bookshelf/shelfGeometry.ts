import type { BookData } from "../../models/BookData";
import { bookVolume, DEPTH_SHIFT } from "./Book/bookGeometry";

/**
 * Geometry of the 3D shelf.
 *
 * Every book's size comes from its real dimensions, so the *only* safe way to
 * fit a shelf on a narrow screen is to scale the whole scene uniformly — scaling
 * axes independently would distort proportions that are meant to match the
 * physical books.
 *
 * Books stand upright, and the board is drawn with their same projection
 * (`DEPTH_SHIFT`): anything that runs along the shelf is horizontal on screen,
 * and only depth moves a point right and up.
 */

/** Thickness of the shelf board, in px — the front edge you actually see. */
const PLANK_THICKNESS = 14;

/** Horizontal spacing between two spines, in px. */
const BOOK_GAP = 5;

/** How far the board sticks out past the first and last book, in px. */
const PLANK_OVERHANG = 28;

/** How far the board sticks out in front of the spines, in px of depth. */
const PLANK_LIP = 40;

/** Slack around the projected scene so glows and hover states aren't clipped. */
const SCENE_PADDING = 18;

export type ShelfScene = {
  /** Projected width of the whole scene, in px (unscaled). */
  width: number;
  /** Projected height of the whole scene, in px (unscaled). */
  height: number;
  /** Lengths and angles that `Bookshelf.css` draws the shelf with. */
  cssVars: Record<`--${string}`, string>;
  /** One per book, in the same order. */
  books: {
    /** Moves the open cover sideways from the middle of its spine, in px. */
    openShift: number;
    /** Projected width of the closed cover, in px. */
    side: number;
  }[];
};

/** Projected layout of one shelf with at least one book, at scale 1. */
export function measureScene(books: BookData[]): ShelfScene {
  const volumes = books.map((book) => bookVolume(book.size));

  const contentWidth = volumes.reduce(
    (sum, { thickness }) => sum + thickness + BOOK_GAP,
    0,
  );
  const rowHeight = Math.max(...volumes.map(({ height }) => height));
  const maxDepth = Math.max(...volumes.map(({ depth }) => depth));

  const topProjection = maxDepth * DEPTH_SHIFT.y;
  const plankDrop = PLANK_LIP * DEPTH_SHIFT.y;
  const plankDepth = maxDepth + PLANK_LIP;

  // Where the scene starts and ends, measured from the left of the row. It has
  // to be at least as wide as an open cover.
  const left = -(PLANK_OVERHANG + PLANK_LIP * DEPTH_SHIFT.x);
  const right = Math.max(
    contentWidth + PLANK_OVERHANG + maxDepth * DEPTH_SHIFT.x,
    left + maxDepth,
  );

  let bookLeft = 0;
  const placedBooks = volumes.map(({ thickness, depth }) => {
    const center = bookLeft + (thickness + BOOK_GAP) / 2;
    bookLeft += thickness + BOOK_GAP;
    // Centred on the closed book, unless that would leave the scene.
    const coverLeft = Math.min(
      Math.max(center - depth / 2, left),
      right - depth,
    );
    return { openShift: coverLeft - center, side: depth * DEPTH_SHIFT.x };
  });

  const px = (value: number) => `${value}px`;
  const width = right - left + SCENE_PADDING * 2;
  const height =
    topProjection + rowHeight + plankDrop + PLANK_THICKNESS + SCENE_PADDING * 2;

  return {
    width,
    height,
    cssVars: {
      "--scene-w": px(width),
      "--scene-h": px(height),
      "--row-left": px(SCENE_PADDING - left),
      "--content-w": px(contentWidth),
      "--row-h": px(rowHeight),
      "--top-projection": px(topProjection),
      "--baseline": px(plankDrop + PLANK_THICKNESS + SCENE_PADDING),
      "--book-gap": px(BOOK_GAP),
      "--plank-left": px(left),
      "--plank-w": px(contentWidth + PLANK_OVERHANG * 2),
      "--plank-drop": px(plankDrop),
      "--plank-thickness": px(PLANK_THICKNESS),
      "--plank-rise": px(plankDepth * DEPTH_SHIFT.y),
      "--plank-skew": `${-Math.atan(DEPTH_SHIFT.x / DEPTH_SHIFT.y)}rad`,
    },
    books: placedBooks,
  };
}
