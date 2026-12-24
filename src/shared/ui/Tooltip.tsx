import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { cx } from "../lib/cx";

const GAP = 8;
const EDGE = 8;

type TooltipProps = {
  content: ReactNode;
  children: ReactNode;
  /** Classes for the button that wraps `children`. */
  triggerClassName?: string;
  label?: string;
};

/**
 * Tooltip that works with hover, keyboard focus *and* tap from one code path —
 * the previous implementation needed `trigger={isMobile ? "click" : "hover"}`.
 *
 * The bubble is `position: fixed` and clamped to the viewport, so it can neither
 * be clipped by an ancestor's `overflow` nor run off the edge of a phone screen
 * (the old one was a flat `w-96`). It renders in `document.body` because an
 * ancestor with a `transform` would otherwise become its positioning origin.
 */
export function Tooltip({
  content,
  children,
  triggerClassName,
  label,
}: TooltipProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);

  const place = useCallback(() => {
    const trigger = triggerRef.current;
    const bubble = bubbleRef.current;
    if (!trigger || !bubble) return;

    const t = trigger.getBoundingClientRect();
    const b = bubble.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    const left = Math.min(
      Math.max(t.left + t.width / 2 - b.width / 2, EDGE),
      Math.max(EDGE, vw - b.width - EDGE),
    );
    const below = t.bottom + GAP;
    const top =
      below + b.height + EDGE > vh && t.top - b.height - GAP > EDGE
        ? t.top - b.height - GAP
        : below;

    setPos({ top, left });
  }, []);

  useLayoutEffect(() => {
    if (open) place();
  }, [open, place]);

  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    // Focusing an off-screen trigger scrolls it into view, so a tooltip opened
    // by keyboard follows its trigger instead of closing.
    const onScroll = () =>
      triggerRef.current?.matches(":focus-visible") ? place() : close();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", close);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", close);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, place]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-describedby={open ? id : undefined}
        aria-label={label}
        data-open={open || undefined}
        className={cx("cursor-pointer", triggerClassName)}
        onPointerEnter={(e) => e.pointerType !== "touch" && setOpen(true)}
        onPointerLeave={(e) => e.pointerType !== "touch" && setOpen(false)}
        // Keyboard focus only: a tap also focuses the button, and opening here
        // would make the click that follows close the bubble again.
        onFocus={(e) =>
          e.currentTarget.matches(":focus-visible") && setOpen(true)
        }
        onBlur={() => setOpen(false)}
        onClick={() => setOpen((v) => !v)}
      >
        {children}
      </button>

      {open
        ? createPortal(
            <div
              ref={bubbleRef}
              id={id}
              role="tooltip"
              style={{
                top: pos?.top ?? 0,
                left: pos?.left ?? 0,
                // Avoid a one-frame flash at 0,0 before the first measurement.
                visibility: pos ? "visible" : "hidden",
              }}
              className="pointer-events-none fixed z-50 w-max max-w-[min(20rem,calc(100vw-1rem))] animate-fade-in rounded-md border border-edge-strong bg-surface-2 px-3 py-2 text-xs leading-snug font-medium text-content-1 shadow-raised"
            >
              {content}
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
