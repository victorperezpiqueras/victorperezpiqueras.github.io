import type { ReactNode } from "react";
import { trackLink } from "../lib/analytics";

type SocialIconProps = {
  /** Accessible name — the icon alone never labelled these links before. */
  label: string;
  href: string;
  icon: ReactNode;
};

export function SocialIcon({ label, href, icon }: SocialIconProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer me"
      aria-label={label}
      title={label}
      onClick={() => trackLink(href, "header")}
      className="inline-grid h-11 w-11 place-items-center rounded-full bg-surface-2 text-content-1 ring-1 ring-edge-subtle transition-[color,background-color,translate] duration-base ease-out ring-inset hover:-translate-y-0.5 hover:bg-accent-500 hover:text-content-onAccent hover:ring-accent-400"
    >
      <span aria-hidden="true" className="text-xl">
        {icon}
      </span>
    </a>
  );
}
