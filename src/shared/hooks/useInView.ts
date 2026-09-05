import { useEffect, useRef, useState } from "react";

type Options = {
  /** Once true, stay true. Useful for one-shot reveals and lazy loads. */
  once?: boolean;
  rootMargin?: string;
  threshold?: number;
};

/** Tracks whether an element is inside the viewport. */
export function useInView<T extends HTMLElement>({
  once = true,
  rootMargin = "0px",
  threshold = 0.25,
}: Options = {}) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.isIntersecting) {
          setInView(true);
          if (once) observer.disconnect();
        } else if (!once) {
          setInView(false);
        }
      },
      { rootMargin, threshold },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [once, rootMargin, threshold]);

  return [ref, inView] as const;
}
