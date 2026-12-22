import type { AnchorHTMLAttributes, ReactNode } from "react";
import { trackLink } from "../lib/analytics";
import { cx } from "../lib/cx";

type ExternalLinkProps = Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  "href" | "target" | "rel"
> & {
  href?: string;
  /** GA label for the section the link lives in. */
  track?: string;
  children: ReactNode;
  /** Rendered instead of an anchor when `href` is missing. */
  fallbackAs?: "div" | "span";
};

/**
 * One place that guarantees `target="_blank"` always ships with
 * `rel="noopener noreferrer"`, and that a missing URL degrades to a plain
 * element instead of `<a href={undefined}>`.
 */
export function ExternalLink({
  href,
  track,
  children,
  className,
  onClick,
  fallbackAs: Fallback = "div",
  ...rest
}: ExternalLinkProps) {
  if (!href) {
    return (
      <Fallback className={className} {...(rest as object)}>
        {children}
      </Fallback>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cx("no-underline", className)}
      onClick={(event) => {
        if (track) trackLink(href, track);
        onClick?.(event);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
