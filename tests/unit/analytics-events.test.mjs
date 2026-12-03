import test from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "./load-ts.mjs";

const { contactMethodFromHref, safeSearchTerm, trackSearch, trackContactClick } =
  await loadTs("lib/analytics-events.ts");

function withWindow(fn) {
  const calls = { gtag: [], clarity: [] };
  globalThis.window = {
    gtag: (...a) => calls.gtag.push(a),
    clarity: (...a) => calls.clarity.push(a),
  };
  globalThis.location = { pathname: "/site/contact/" };
  try {
    fn(calls);
  } finally {
    delete globalThis.window;
    delete globalThis.location;
  }
}

test("contact links are recognised by method", () => {
  assert.equal(contactMethodFromHref("mailto:support@playtronica.com"), "email");
  assert.equal(contactMethodFromHref("MAILTO:support@playtronica.com?subject=Hi"), "email");
  assert.equal(contactMethodFromHref("https://wa.me/123456?text=hello"), "whatsapp");
  assert.equal(contactMethodFromHref("https://api.whatsapp.com/send?phone=1"), "whatsapp");
  assert.equal(contactMethodFromHref("/site/contact/"), null);
  assert.equal(contactMethodFromHref("https://playtronica.com/?ref=wa.me"), null);
  assert.equal(contactMethodFromHref("https://wa.media.example.com/"), null);
  assert.equal(contactMethodFromHref(""), null);
  assert.equal(contactMethodFromHref(null), null);
});

test("contact_click sends only the channel and the page — no address, number or message", () => {
  withWindow((calls) => {
    trackContactClick("whatsapp");
    trackContactClick("email");
    assert.deepEqual(calls.gtag, [
      ["event", "contact_click", { method: "whatsapp", page_path: "/site/contact/" }],
      ["event", "contact_click", { method: "email", page_path: "/site/contact/" }],
    ]);
    assert.deepEqual(calls.clarity[0], ["event", "contact_click_whatsapp"]);
  });
});

test("search term: emails, phone and order numbers are redacted, long text is cut", () => {
  assert.equal(safeSearchTerm("  koala   app "), "koala app");
  assert.equal(safeSearchTerm("jane@example.com not working"), "[redacted]");
  assert.equal(safeSearchTerm("order 123456"), "[redacted]");
  assert.equal(safeSearchTerm("+44 20 7946 0958"), "[redacted]");
  assert.equal(safeSearchTerm("midi channel 10"), "midi channel 10");
  assert.equal(safeSearchTerm("touchme 2024"), "touchme 2024");
  assert.equal(safeSearchTerm("x".repeat(200)).length, 60);
  withWindow((calls) => {
    trackSearch("where is order 34739123", 2);
    assert.equal(calls.gtag[0][2].search_term, "[redacted]");
    assert.ok(!JSON.stringify(calls).includes("34739123"));
  });
});

test("search goes to GA4 with search_term and results_count; empty queries are not sent", () => {
  withWindow((calls) => {
    trackSearch("  koala  ", 0);
    trackSearch("   ", 3);
    trackSearch("", 0);
    assert.deepEqual(calls.gtag, [[
      "event", "search",
      { search_term: "koala", results_count: 0, page_path: "/site/contact/" },
    ]]);
    assert.deepEqual(calls.clarity[0], ["event", "search_no_results"]);
  });
});

test("no trackers loaded, or no window at all — silent no-op", () => {
  trackSearch("koala", 1);
  trackContactClick("email");
  globalThis.window = {};
  try {
    trackSearch("koala", 1);
    trackContactClick("email");
  } finally {
    delete globalThis.window;
  }
});
