import { DEFAULT_BOOK_DEPTH, type BookData } from "../../models/BookData";

/**
 * Geometry of the 3D shelf.
 *
 * Every book's height, spine thickness and depth come from `data.json` in px, so
 * the *only* safe way to fit a shelf on a narrow screen is to scale the whole
 * scene uniformly — scaling axes independently would distort proportions that are
 * meant to match the physical books.
 *
 * Three choices keep the scene coherent:
 *
 *  - the **camera** (`CAMERA`) is applied identically to every book and to the
 *    board, each in its own 3D context. Rotating the row as a whole instead would
 *    make books further along it recede, and Chromium loses pointer events inside
 *    a shared `preserve-3d` subtree;
 *  - the projection is **orthographic** (no `perspective` anywhere), so every
 *    book on the row is seen from exactly the same angle and at the same size,
 *    however far along the row it sits;
 *  - the camera has **no z-rotation**, so horizontal lines stay horizontal and
 *    the shelf reads as level. The tilt you see on the books is `BOOK_LEAN`, and
 *    it pivots on each book's *base*, which is why their feet stay on the board.
 */

/** Applied to each book and the board. No z term — the shelf stays level. */
export const CAMERA = { x: -10, y: -20 } as const;

/** Lean of each book, in degrees, pivoting on its own base. */
export const BOOK_LEAN = -15;

/** Thickness of the shelf board, in px — the front edge you actually see. */
export const PLANK_THICKNESS = 14;

/** Horizontal spacing between two spines, in px. */
export const BOOK_GAP = 5;

/** How far the board sticks out past the first and last book, in px. */
export const PLANK_OVERHANG = 28;

/** Slack around the projected scene so glows and hover states aren't clipped. */
export const SCENE_PADDING = 18;

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
const sin = (degrees: number) => Math.abs(Math.sin(toRadians(degrees)));

const px = (value: string | undefined, fallback: number) => {
  const parsed = Number.parseFloat(value ?? "");
  return Number.isFinite(parsed) ? parsed : fallback;
};

const DEFAULT_DEPTH = px(DEFAULT_BOOK_DEPTH, 190);

export const bookDepth = (book: BookData) => px(book.depth, DEFAULT_DEPTH);

export type SceneBox = {
  /** Projected width of the whole scene, in px (unscaled). */
  width: number;
  /** Projected height of the whole scene, in px (unscaled). */
  height: number;
  /** Width of the row of books before any rotation, in px. */
  contentWidth: number;
  /** Tallest book, in px — this is the row's height. */
  rowHeight: number;
  /** Depth of the board, in px. */
  plankDepth: number;
  /** Distance from the scene's bottom edge up to the books' baseline, in px. */
  baselineOffset: number;
  /** Room the lean needs to the left of the row, in px. */
  leanOverhang: number;
};

/**
 * Projected bounding box of one shelf at scale 1.
 *
 * The allowances, each a plain projection of a known angle:
 *  - leaning a book by `BOOK_LEAN` swings its top `h · sin(lean)` to the left;
 *  - the camera's `y` turn projects the last cover `depth · sin y` to the right;
 *  - the camera's `x` tip shows `depth · sin x` of the top page block above the
 *    books, and the same amount of the board's surface below them;
 *  - pivoting on the base dips the outer bottom corner `w · sin(lean) / 2`.
 *
 * They are upper bounds on purpose: over-allowing costs a little whitespace,
 * under-allowing would clip a rotated cover.
 */
export function measureScene(books: BookData[]): SceneBox {
  if (books.length === 0) {
    return {
      width: 1,
      height: 1,
      contentWidth: 1,
      rowHeight: 1,
      plankDepth: 1,
      baselineOffset: 0,
      leanOverhang: 0,
    };
  }

  const widths = books.map((book) => px(book.spine.width, 0));
  const contentWidth =
    widths.reduce((sum, width) => sum + width, 0) +
    BOOK_GAP * Math.max(0, books.length - 1);

  const maxWidth = Math.max(...widths);
  const rowHeight = Math.max(...books.map((book) => px(book.height, 0)));
  const plankDepth = Math.max(...books.map(bookDepth));

  const leanOverhang = rowHeight * sin(BOOK_LEAN);
  const baseDip = (maxWidth * sin(BOOK_LEAN)) / 2;
  const coverProjection = plankDepth * sin(CAMERA.y);
  const tipProjection = plankDepth * sin(CAMERA.x);
  const plankProjection = tipProjection + PLANK_THICKNESS;

  return {
    width:
      contentWidth +
      leanOverhang +
      coverProjection +
      PLANK_OVERHANG * 2 +
      SCENE_PADDING * 2,
    height:
      rowHeight + tipProjection + baseDip + plankProjection + SCENE_PADDING * 2,
    contentWidth,
    rowHeight,
    plankDepth,
    baselineOffset: plankProjection + baseDip + SCENE_PADDING,
    leanOverhang,
  };
}
