import { FaCheck } from "react-icons/fa";

type ToastProps = {
  open: boolean;
  message: string;
};

/**
 * Bottom-centred confirmation, replacing MUI's `Snackbar` + `Alert`.
 * `aria-live="polite"` so the message is announced without stealing focus.
 */
export function Toast({ open, message }: ToastProps) {
  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed inset-x-0 bottom-above-nav z-50 flex justify-center px-4"
    >
      {open ? (
        <div className="flex animate-toast-in items-center gap-2 rounded-md border border-accent-500/40 bg-surface-2 px-4 py-2.5 text-sm font-medium text-content-1 shadow-raised">
          <FaCheck aria-hidden="true" className="text-accent-400" />
          {message}
        </div>
      ) : null}
    </div>
  );
}
