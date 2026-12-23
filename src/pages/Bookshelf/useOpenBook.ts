import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Tracks the one open book, whether a mouse, the keyboard or a tap opened it.
 *
 * The pointer in use decides, not a media query: a hybrid laptop has both a
 * mouse and a touch screen. State, not `:hover` or `:focus`, decides which book
 * is open, because phones can leave both on the book when the visitor taps
 * elsewhere.
 */
export function useOpenBook() {
  const [usingTouch, setUsingTouch] = useState(false);
  const [openTitle, setOpenTitle] = useState<string | null>(null);
  /**
   * The book link exactly under the last tap or click. Chromium sends a tap to
   * the link whose box looks nearest, and it ignores that the areas are slanted,
   * so the target of a tap can be the book next to the one touched.
   */
  const pressedLink = useRef<Element | null>(null);

  useEffect(() => {
    const onPointerOver = (event: PointerEvent) => {
      setUsingTouch(event.pointerType === "touch");
    };
    // A scroll ends in `pointercancel`, so it doesn't close the open book.
    const onPointerUp = (event: PointerEvent) => {
      const pressed = document.elementFromPoint(event.clientX, event.clientY);
      pressedLink.current = pressed?.closest(".shelf__link") ?? null;
      if (!pressed?.closest(".shelf__link--open")) setOpenTitle(null);
    };
    document.addEventListener("pointerover", onPointerOver);
    document.addEventListener("pointerup", onPointerUp);
    return () => {
      document.removeEventListener("pointerover", onPointerOver);
      document.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

  const open = useCallback((title: string) => setOpenTitle(title), []);
  /** Does nothing if another book has been opened since. */
  const close = useCallback(
    (title: string) =>
      setOpenTitle((current) => (current === title ? null : current)),
    [],
  );

  return { usingTouch, openTitle, pressedLink, open, close };
}
