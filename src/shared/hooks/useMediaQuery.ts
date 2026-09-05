import { useCallback, useMemo, useSyncExternalStore } from "react";

/**
 * Reactive media query.
 *
 * Prefer CSS breakpoints for anything purely visual — reach for this only when
 * the *markup* has to differ (e.g. rendering a PDF embed at all). Unlike the
 * width probe this replaces, it re-renders on resize and orientation change.
 */
export function useMediaQuery(query: string): boolean {
  const mql = useMemo(
    () =>
      typeof window !== "undefined" && "matchMedia" in window
        ? window.matchMedia(query)
        : null,
    [query],
  );

  const subscribe = useCallback(
    (onChange: () => void) => {
      mql?.addEventListener("change", onChange);
      return () => mql?.removeEventListener("change", onChange);
    },
    [mql],
  );

  return useSyncExternalStore(
    subscribe,
    () => mql?.matches ?? false,
    () => false,
  );
}

/** Tailwind's `md` breakpoint, as a hook. Coarse pointers count as small. */
export const useIsSmallScreen = () => useMediaQuery("(max-width: 767px)");

/** True when the primary input can't hover — i.e. touch. */
export const useIsTouch = () => useMediaQuery("(hover: none)");

/** True when the visitor asked the OS to limit animation. */
export const usePrefersReducedMotion = () =>
  useMediaQuery("(prefers-reduced-motion: reduce)");
