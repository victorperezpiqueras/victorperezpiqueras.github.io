import type { CSSProperties } from "react";
import type { HeaderBadge } from "../../models/HeaderBadge";
import { badgeUrl } from "../lib/assets";
import { trackLink } from "../lib/analytics";
import "./StackedBadges.css";

export function StackedBadges({
  badges,
  groupLabel,
}: {
  badges: HeaderBadge[];
  groupLabel: string;
}) {
  return (
    <ul className="badge-stack m-0 list-none p-0" aria-label={groupLabel}>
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
            onClick={() => trackLink(badge.url, "header")}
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
