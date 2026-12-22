import { useEffect, useRef, useState, type ReactNode } from "react";
import { cx } from "../lib/cx";

export type SectionMeta = {
  id: string;
  label: string;
  /** Short label used when horizontal room is tight. */
  shortLabel?: string;
  icon: ReactNode;
};

const FADE = "1.5rem";

type SectionNavProps = {
  sections: SectionMeta[];
  activeId: string;
  onChange: (id: string) => void;
};

/**
 * Sticky, horizontally scrollable pill nav replacing MUI `Tabs`.
 *
 * Implements the tabs pattern properly: roving tabindex, arrow/Home/End keys,
 * `aria-selected`, and 44px touch targets. Instead of MUI's scroll arrows (which
 * ate horizontal room on a phone) the strip fades at whichever end still has
 * content, which is the conventional mobile affordance.
 */
export function SectionNav({ sections, activeId, onChange }: SectionNavProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: true });

  // Track which ends are scrolled away so the fade only shows where it means
  // something.
  useEffect(() => {
    const node = scrollerRef.current;
    if (!node) return;

    const update = () => {
      const max = node.scrollWidth - node.clientWidth;
      setEdges({
        start: node.scrollLeft <= 1,
        end: max <= 1 || node.scrollLeft >= max - 1,
      });
    };

    update();
    node.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => {
      node.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, [sections.length]);

  // Keep the selected pill visible when the section changes from elsewhere.
  useEffect(() => {
    scrollerRef.current
      ?.querySelector<HTMLElement>(`[data-section-id="${activeId}"]`)
      ?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [activeId]);

  const moveFocus = (fromIndex: number, delta: number) => {
    const next = (fromIndex + delta + sections.length) % sections.length;
    const target = sections[next];
    if (!target) return;
    onChange(target.id);
    scrollerRef.current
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

  const mask = `linear-gradient(to right, transparent 0, #000 ${
    edges.start ? "0px" : FADE
  }, #000 calc(100% - ${edges.end ? "0px" : FADE}), transparent 100%)`;

  return (
    <div className="sticky top-0 z-30 border-b border-edge-subtle bg-surface-0/85 backdrop-blur-md">
      <div className="mx-auto w-full max-w-page px-2 sm:px-4">
        <div
          ref={scrollerRef}
          role="tablist"
          aria-label="Portfolio sections"
          aria-orientation="horizontal"
          className="no-scrollbar flex snap-x snap-mandatory gap-1 overflow-x-auto py-2"
          style={{ maskImage: mask, WebkitMaskImage: mask }}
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
                  "inline-flex min-h-11 shrink-0 snap-start items-center gap-2 rounded-md px-3.5 text-sm font-semibold transition-colors duration-fast",
                  selected
                    ? "bg-accent-500/15 text-accent-300 ring-1 ring-accent-500/30 ring-inset"
                    : "text-content-2 hover:bg-surface-2 hover:text-content-1",
                )}
              >
                <span aria-hidden="true" className="text-base">
                  {section.icon}
                </span>
                <span className="hidden sm:inline">{section.label}</span>
                <span className="sm:hidden">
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
