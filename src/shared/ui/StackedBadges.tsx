import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
} from "react";
import type { HeaderBadge } from "../../models/HeaderBadge";
import { badgeUrl } from "../lib/assets";
import { trackLink } from "../lib/analytics";
import { cx } from "../lib/cx";
import "./StackedBadges.css";

/**
 * Overlapping badges that expand on hover, keyboard focus or a first tap.
 *
 * On touch, the first tap expands the stack and the next one opens a badge. CSS
 * handles keyboard focus; state handles the rest, because `:hover` stays on a
 * tapped badge and `(hover: hover)` can be false on a laptop with a touch screen.
 */
export function StackedBadges({
  badges,
  groupLabel,
}: {
  badges: HeaderBadge[];
  groupLabel: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const stack = useRef<HTMLUListElement>(null);
  // The pointer in use decides, not a media query: a hybrid laptop has both a
  // mouse and a touch screen.
  const usingTouch = useRef(false);

  useEffect(() => {
    // A scroll ends in `pointercancel`, so it doesn't close the stack.
    const onPointerUp = (event: PointerEvent) => {
      if (!stack.current?.contains(event.target as Node)) setExpanded(false);
    };
    document.addEventListener("pointerup", onPointerUp);
    return () => document.removeEventListener("pointerup", onPointerUp);
  }, []);

  const onBadgeClick = (event: MouseEvent, url: string) => {
    // `detail` is 0 when a keyboard, not a tap, activates the link.
    const isTap = usingTouch.current && event.detail > 0;
    if (isTap && !expanded) {
      event.preventDefault();
      setExpanded(true);
      return;
    }
    trackLink(url, "header");
  };

  return (
    <ul
      ref={stack}
      className={cx(
        "badge-stack m-0 list-none p-0",
        expanded && "badge-stack--expanded",
      )}
      aria-label={groupLabel}
      onPointerEnter={(event) => {
        if (event.pointerType !== "touch") setExpanded(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== "touch") setExpanded(false);
      }}
      onPointerDown={(event) => {
        usingTouch.current = event.pointerType === "touch";
      }}
    >
      {badges.map((badge, index) => (
        <li
          key={badge.img}
          className="badge-stack__item"
          style={{ "--i": index } as CSSProperties}
        >
          <a
            href={badge.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={badge.label}
            title={badge.label}
            onClick={(event) => onBadgeClick(event, badge.url)}
            className="block"
          >
            <img
              src={badgeUrl(badge.img)}
              alt=""
              width={56}
              height={56}
              loading="lazy"
              decoding="async"
            />
          </a>
        </li>
      ))}
    </ul>
  );
}
