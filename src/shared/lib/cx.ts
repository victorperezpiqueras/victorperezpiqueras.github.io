type ClassValue = string | false | null | undefined;

/** Joins conditional class names. Small stand-in for `clsx`. */
export const cx = (...values: ClassValue[]): string =>
  values.filter(Boolean).join(" ");
