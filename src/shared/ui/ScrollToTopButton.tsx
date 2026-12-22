import { useEffect, useState } from "react";
import { FaArrowUp } from "react-icons/fa";
import { cx } from "../lib/cx";

/** Appears once the visitor is a quarter of a viewport down the page. */
export function ScrollToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () =>
      setVisible(window.scrollY > window.innerHeight * 0.25);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="pointer-events-none fixed right-4 bottom-above-nav z-40 safe-r">
      <button
        type="button"
        aria-label="Scroll back to top"
        title="Back to top"
        tabIndex={visible ? 0 : -1}
        aria-hidden={!visible}
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className={cx(
          "grid h-12 w-12 place-items-center rounded-full bg-accent-500 text-content-onAccent shadow-raised transition-all duration-base ease-out hover:bg-accent-400",
          visible
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "translate-y-3 opacity-0",
        )}
      >
        <FaArrowUp aria-hidden="true" size={18} />
      </button>
    </div>
  );
}
