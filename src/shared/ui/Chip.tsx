import type { ReactNode } from "react";
import { cx } from "../lib/cx";

export type ChipTone = "neutral" | "accent" | "violet" | "sky" | "amber";

/**
 * Tinted-background + light-text pairs. On a dark surface a translucent tint
 * with a coloured label reads better than the old solid pastel fills, and every
 * pair here clears AA (the previous `bg-green-400 text-white` did not).
 */
const TONES: Record<ChipTone, string> = {
  neutral: "bg-surface-2 text-content-2 ring-edge-subtle",
  accent: "bg-accent-500/15 text-accent-300 ring-accent-500/30",
  violet: "bg-hue-violet/15 text-hue-violet ring-hue-violet/30",
  sky: "bg-hue-sky/15 text-hue-sky ring-hue-sky/30",
  amber: "bg-hue-amber/15 text-hue-amber ring-hue-amber/30",
};

type ChipProps = {
  children: ReactNode;
  tone?: ChipTone;
  /** Leading icon; assumed decorative and hidden from assistive tech. */
  icon?: ReactNode;
  className?: string;
};

export function Chip({
  children,
  tone = "neutral",
  icon,
  className,
}: ChipProps) {
  return (
    <span
      className={cx(
        "inline-flex max-w-full items-center gap-1.5 rounded-sm px-2 py-1 text-xs font-medium ring-1 ring-inset",
        TONES[tone],
        className,
      )}
    >
      {icon ? (
        <span aria-hidden="true" className="flex shrink-0 items-center">
          {icon}
        </span>
      ) : null}
      <span className="truncate">{children}</span>
    </span>
  );
}
