import { useCallback, useEffect, useState } from "react";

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

  useEffect(() => {
    const onPointerOver = (event: PointerEvent) => {
      setUsingTouch(event.pointerType === "touch");
    };
    // A scroll ends in `pointercancel`, so it doesn't close the open book.
    const onPointerUp = (event: PointerEvent) => {
      const target = event.target as Element;
      if (!target.closest(".shelf__link--open")) setOpenTitle(null);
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

  return { usingTouch, openTitle, open, close };
}
