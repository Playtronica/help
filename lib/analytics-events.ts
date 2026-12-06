import {dispatchHelpSearchResults} from './amplitude-client.mjs';

/**
 * Measurement events that are not tied to one component.
 *
 *   search         — what readers type into the Help search and how many
 *                    results they got (GA4 recommended event name, so it shows
 *                    up in the standard "search term" reports).
 *   contact_click  — a reader left an article to write to us: a `mailto:` link
 *                    or a WhatsApp (`wa.me`) link, with the page they were on.
 *
 * Same fan-out as `trackFeedback` in lib/whatsapp-feedback.ts: GA4 through
 * `window.gtag` and Microsoft Clarity through `window.clarity`, each a silent
 * no-op when the tracker is not loaded. Nothing here renders anything.
 */

export type ContactMethod = "email" | "whatsapp";

/** Which contact channel a link opens, or null for every other link. */
export function contactMethodFromHref(href: string | null | undefined): ContactMethod | null {
  if (!href) return null;
  const h = href.trim().toLowerCase();
  if (h.startsWith("mailto:")) return "email";
  if (/^(https?:)?\/\/(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)(\/|$|\?)/.test(h)) return "whatsapp";
  if (h.startsWith("whatsapp:")) return "whatsapp";
  return null;
}

const SEARCH_TERM_MAX = 60;

/**
 * The search box is free text: a reader can paste an email address, a phone or
 * an order number. Those never go to analytics — the term is replaced, the
 * event (and its result count) is kept.
 */
export function safeSearchTerm(term: string): string {
  const t = term.trim().replace(/\s+/g, " ");
  if (!t) return "";
  if (t.includes("@") || /\d(?:[\s().+-]*\d){5,}/.test(t)) return "[redacted]";
  return t.slice(0, SEARCH_TERM_MAX);
}

type Trackers = {
  gtag?: (...args: unknown[]) => void;
  clarity?: (...args: unknown[]) => void;
};

function trackers(): Trackers | null {
  return typeof window === "undefined" ? null : (window as unknown as Trackers);
}

function pagePath(): string {
  return typeof location !== "undefined" ? location.pathname : "";
}

/** One finished search query (the caller debounces — never one per keystroke). */
export function trackSearch(term: string, resultsCount: number): void {
  const w = trackers();
  const searchTerm = safeSearchTerm(term);
  if (!w || !searchTerm) return;
  // Amplitude sees only a length bucket and the displayed count, gated by its own controller.
  dispatchHelpSearchResults(term.trim().length, resultsCount);
  try {
    w.gtag?.("event", "search", {
      search_term: searchTerm,
      results_count: resultsCount,
      page_path: pagePath(),
    });
  } catch {
    /* gtag not loaded — non-fatal */
  }
  try {
    w.clarity?.("event", resultsCount === 0 ? "search_no_results" : "search");
    w.clarity?.("set", "search_results", resultsCount === 0 ? "none" : "some");
  } catch {
    /* Clarity not loaded — non-fatal */
  }
}

/**
 * A click on a `mailto:` or WhatsApp link. Only the channel and the page are
 * sent — never the address, the number or the pre-filled message.
 */
export function trackContactClick(method: ContactMethod): void {
  const w = trackers();
  if (!w) return;
  try {
    w.gtag?.("event", "contact_click", {
      method,
      page_path: pagePath(),
    });
  } catch {
    /* gtag not loaded — non-fatal */
  }
  try {
    w.clarity?.("event", `contact_click_${method}`);
    w.clarity?.("set", "contact_click", method);
  } catch {
    /* Clarity not loaded — non-fatal */
  }
}
