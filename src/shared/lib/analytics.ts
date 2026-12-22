import ReactGA from "react-ga4";

type TrackEventArgs = {
  category: string;
  action: string;
  label: string;
};

/**
 * Sends a GA4 event.
 *
 * Deliberately *not* named `use…`: it is a plain function called from event
 * handlers, and the old `useAnalyticsEventTracker` name made every call site
 * look like a hook call outside a component body.
 */
export function trackEvent({ category, action, label }: TrackEventArgs): void {
  ReactGA.event({ category, action, label });
}

/** Convenience wrapper for the "user opened an external link" case. */
export function trackLink(url: string, label: string): void {
  trackEvent({ category: "link", action: `open ${url}`, label });
}
