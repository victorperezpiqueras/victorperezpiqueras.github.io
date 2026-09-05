import { cx } from "../lib/cx";

export type ButtonVariant = "primary" | "secondary" | "ghost";

export const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "bg-accent-500 text-content-onAccent hover:bg-accent-400 shadow-accent",
  secondary:
    "bg-surface-2 text-content-1 ring-1 ring-inset ring-edge-subtle hover:bg-surface-3 hover:ring-edge-strong",
  ghost: "text-content-2 hover:bg-surface-2 hover:text-content-1",
};

/** 44px min touch target on every variant — the old buttons were ~32px. */
export const BUTTON_BASE =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 text-sm font-semibold no-underline transition-colors duration-fast disabled:pointer-events-none disabled:opacity-50";

/** Same visuals as `<Button>`, for anchors. */
export const buttonClasses = (
  variant: ButtonVariant = "primary",
  extra?: string,
) => cx(BUTTON_BASE, BUTTON_VARIANTS[variant], extra);
