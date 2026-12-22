import type { ReactNode } from "react";
import { cx } from "../lib/cx";

/**
 * Semantic timeline, replacing flowbite's `Timeline`.
 *
 * The rail is a `::before` pseudo-element on each item, so nesting and the last
 * item's missing tail need no JS and no negative-margin corrections (the old
 * `px-10` + `-ml-4` pairs existed purely to undo flowbite's own padding).
 */
export function Timeline({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <ol className={cx("m-0 list-none p-0", className)}>{children}</ol>;
}

type TimelineItemProps = {
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
};

export function TimelineItem({ icon, children, className }: TimelineItemProps) {
  return (
    <li
      className={cx(
        "relative pb-6 pl-10 last:pb-0",
        "before:absolute before:bottom-1 before:left-[0.9375rem] before:top-8 before:w-px before:bg-edge-subtle before:content-[''] last:before:hidden",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="absolute left-0 top-1 grid h-8 w-8 place-items-center rounded-full bg-surface-2 text-accent-400 ring-1 ring-edge-subtle"
      >
        {icon}
      </span>
      {children}
    </li>
  );
}

export function TimelineTitle({ children }: { children: ReactNode }) {
  return (
    <h4 className="m-0 text-base font-semibold text-accent-300">{children}</h4>
  );
}

export function TimelineMeta({ children }: { children: ReactNode }) {
  return (
    <p className="m-0 mt-0.5 flex flex-wrap items-baseline gap-x-2 text-sm text-content-3">
      {children}
    </p>
  );
}

export function TimelineBody({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cx("mt-2 text-sm text-content-2", className)}>
      {children}
    </div>
  );
}
