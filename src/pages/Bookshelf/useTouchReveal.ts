import { useCallback, useEffect, useState } from "react";

/**
 * Tracks the book opened by touch, so a first tap can show its cover.
 *
 * The pointer in use decides, not a media query: a hybrid laptop has both a
 * mouse and a touch screen. `usingTouch` lets the CSS ignore `:hover` and focus
 * after a tap, because phones can leave both on the book when the visitor taps
 * elsewhere.
 */
export function useTouchReveal() {
  const [usingTouch, setUsingTouch] = useState(false);
  const [revealed, setRevealed] = useState<string | null>(null);

  useEffect(() => {
    const onPointerOver = (event: PointerEvent) => {
      const isTouch = event.pointerType === "touch";
      setUsingTouch(isTouch);
      if (!isTouch) setRevealed(null);
    };
    // A scroll ends in `pointercancel`, so it doesn't close the open book.
    const onPointerUp = (event: PointerEvent) => {
      const target = event.target as Element;
      if (!target.closest(".book--revealed")) setRevealed(null);
    };
    document.addEventListener("pointerover", onPointerOver);
    document.addEventListener("pointerup", onPointerUp);
    return () => {
      document.removeEventListener("pointerover", onPointerOver);
      document.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

  const reveal = useCallback((title: string) => setRevealed(title), []);

  return { usingTouch, revealed, reveal };
}
