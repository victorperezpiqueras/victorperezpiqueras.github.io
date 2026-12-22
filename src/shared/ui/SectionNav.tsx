import { useLayoutEffect, useRef, type ReactNode } from "react";
import { cx } from "../lib/cx";

export type SectionMeta = {
  id: string;
  label: string;
  /** Short label used in the bottom bar, where horizontal room is tight. */
  shortLabel?: string;
  icon: ReactNode;
};

type SectionNavProps = {
  sections: SectionMeta[];
  activeId: string;
  onChange: (id: string) => void;
};

/**
 * Section tabs: a bar fixed to the bottom of the screen on phones, and a sticky
 * strip of pills above the content from `md` up.
 *
 * Implements the tabs pattern properly: roving tabindex, arrow/Home/End keys,
 * `aria-selected`, and 44px touch targets. Tabs that don't fit in one row, as
 * with enlarged text, wrap onto another, so every section stays visible.
 */
export function SectionNav({ sections, activeId, onChange }: SectionNavProps) {
  const barRef = useRef<HTMLDivElement>(null);

  // The bar grows with the visitor's text size, so the space the page reserves
  // for it is measured.
  useLayoutEffect(() => {
    const node = barRef.current;
    if (!node) return;

    const root = document.documentElement;
    const observer = new ResizeObserver(() =>
      root.style.setProperty("--nav-height", `${node.offsetHeight}px`),
    );
    observer.observe(node, { box: "border-box" });
    return () => {
      observer.disconnect();
      root.style.removeProperty("--nav-height");
    };
  }, []);

  const moveFocus = (fromIndex: number, delta: number) => {
    const next = (fromIndex + delta + sections.length) % sections.length;
    const target = sections[next];
    if (!target) return;
    onChange(target.id);
    barRef.current
      ?.querySelector<HTMLElement>(`[data-section-id="${target.id}"]`)
      ?.focus();
  };

  const onKeyDown = (event: React.KeyboardEvent, index: number) => {
    switch (event.key) {
      case "ArrowRight":
        event.preventDefault();
        moveFocus(index, 1);
        break;
      case "ArrowLeft":
        event.preventDefault();
        moveFocus(index, -1);
        break;
      case "Home":
        event.preventDefault();
        moveFocus(0, 0);
        break;
      case "End":
        event.preventDefault();
        moveFocus(sections.length - 1, 0);
        break;
      default:
        break;
    }
  };

  return (
    <div
      ref={barRef}
      className="z-30 border-edge-subtle bg-surface-0/85 backdrop-blur-md max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:border-t max-md:safe-r max-md:safe-b max-md:safe-l md:sticky md:top-0 md:border-b"
    >
      <div className="mx-auto w-full max-w-page px-1 md:px-4">
        <div
          role="tablist"
          aria-label="Portfolio sections"
          aria-orientation="horizontal"
          className="flex flex-wrap py-1 md:gap-1 md:py-2"
        >
          {sections.map((section, index) => {
            const selected = section.id === activeId;
            return (
              <button
                key={section.id}
                type="button"
                role="tab"
                id={`tab-${section.id}`}
                data-section-id={section.id}
                aria-selected={selected}
                aria-controls={`panel-${section.id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => onChange(section.id)}
                onKeyDown={(event) => onKeyDown(event, index)}
                className={cx(
                  "inline-flex min-h-11 items-center rounded-md font-semibold transition-colors duration-fast max-md:flex-auto max-md:flex-col max-md:justify-center max-md:gap-0.5 max-md:px-1 max-md:py-1 max-md:text-xs md:gap-2 md:px-3.5 md:text-sm",
                  selected
                    ? "bg-accent-500/15 text-accent-300 ring-1 ring-accent-500/30 ring-inset"
                    : "text-content-2 hover:bg-surface-2 hover:text-content-1",
                )}
              >
                <span aria-hidden="true" className="text-lg md:text-base">
                  {section.icon}
                </span>
                <span className="hidden md:inline">{section.label}</span>
                <span className="md:hidden">
                  {section.shortLabel ?? section.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function SectionPanel({
  id,
  active,
  children,
}: {
  id: string;
  active: boolean;
  children: ReactNode;
}) {
  return (
    <div
      role="tabpanel"
      id={`panel-${id}`}
      aria-labelledby={`tab-${id}`}
      hidden={!active}
      tabIndex={active ? 0 : -1}
      className="focus-visible:outline-hidden"
    >
      {/* Only the visible panel is mounted: it keeps the 3D bookshelf's
          transforms and the demo videos out of the document until asked for. */}
      {active ? <div className="animate-fade-in-up">{children}</div> : null}
    </div>
  );
}
