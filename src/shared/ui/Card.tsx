import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../lib/cx";

type CardProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
  /** Adds a hover lift + accent edge. Only for cards that are links. */
  interactive?: boolean;
};

/**
 * The single surface treatment used by every section, replacing the
 * `bg-white rounded text-black p-4` pattern that was repeated per section.
 *
 * Remaining props land on the underlying `div`, so callers can attach pointer
 * handlers (the project cards start their preview on hover this way).
 */
export function Card({ children, className, interactive, ...rest }: CardProps) {
  return (
    <div
      className={cx(
        "relative rounded-lg border border-edge-subtle bg-surface-1 shadow-card",
        // Lift + a restrained zoom. The original cards used `hover:scale-105`
        // (and `scale-110` on research rows), which on a phone pushed the card
        // wider than the viewport; 2% reads as a zoom and still fits the gutter.
        interactive &&
          "transition-[translate,scale,border-color,box-shadow] duration-base ease-out focus-within:-translate-y-0.5 focus-within:scale-[1.02] focus-within:border-accent-500/60 hover:-translate-y-0.5 hover:scale-[1.02] hover:border-accent-500/60 hover:shadow-raised",
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

type CardHeaderProps = {
  title: string;
  /** Decorative emoji or icon rendered before the title. */
  icon?: ReactNode;
  /** Trailing slot — a chevron, a count, a link. */
  action?: ReactNode;
  /** Renders the whole header as a button (for collapsible cards). */
  onToggle?: () => void;
  expanded?: boolean;
  controls?: string;
  className?: string;
};

export function CardHeader({
  title,
  icon,
  action,
  onToggle,
  expanded,
  controls,
  className,
}: CardHeaderProps) {
  const content = (
    <>
      <h3 className="flex min-w-0 items-center gap-2 text-lg font-semibold text-content-1">
        {icon ? (
          <span aria-hidden="true" className="shrink-0 text-accent-400">
            {icon}
          </span>
        ) : null}
        <span className="truncate">{title}</span>
      </h3>
      {action ? <span className="shrink-0">{action}</span> : null}
    </>
  );

  const base = cx(
    "flex w-full items-center justify-between gap-3 px-4 py-3 text-left sm:px-5",
    className,
  );

  if (!onToggle) return <div className={base}>{content}</div>;

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={expanded}
      aria-controls={controls}
      className={cx(
        base,
        "rounded-lg transition-colors duration-fast hover:bg-surface-2/60",
      )}
    >
      {content}
    </button>
  );
}

export function CardBody({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cx("px-4 pb-4 sm:px-5", className)}>{children}</div>;
}
