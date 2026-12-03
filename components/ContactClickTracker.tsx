"use client";

/**
 * ContactClickTracker — one document-level click listener that reports every
 * click on a `mailto:` or WhatsApp link as a `contact_click` event (GA4 +
 * Clarity), with the page the reader was on.
 *
 * Mounted once in the root layout, so it covers links written in Markdown
 * articles, the header "Contact" button, the 404 page and the feedback
 * widgets without touching any of them. Renders nothing and never prevents
 * or delays the navigation.
 */

import { useEffect } from "react";
import { contactMethodFromHref, trackContactClick } from "@/lib/analytics-events";

export function ContactClickTracker() {
  useEffect(() => {
    function onClick(e: MouseEvent) {
      const target = e.target as Element | null;
      const link = target?.closest?.("a[href]");
      if (!link) return;
      const href = link.getAttribute("href") || "";
      const method = contactMethodFromHref(href);
      if (method) trackContactClick(method, href);
    }
    // Capture phase: still fires if a widget stops propagation.
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
