import { cx } from "../lib/cx";

type SpinnerProps = {
  className?: string;
  label?: string;
};

/** Replaces flowbite's `Spinner`. */
export function Spinner({ className, label = "Loading" }: SpinnerProps) {
  return (
    <span role="status" aria-label={label} className="inline-flex">
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className={cx("h-6 w-6 animate-spin text-accent-400", className)}
      >
        <circle
          cx="12"
          cy="12"
          r="9"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.25"
          strokeWidth="3"
        />
        <path
          d="M21 12a9 9 0 0 0-9-9"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

/**
 * Placeholder shown while a media asset loads. Takes its size from the parent
 * so it can't introduce layout shift the way the old fixed `h-40` box did.
 */
export function MediaSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cx(
        "flex items-center justify-center bg-surface-2/70",
        className,
      )}
    >
      <Spinner />
    </div>
  );
}
