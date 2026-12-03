import test from "node:test";
import assert from "node:assert/strict";
import { loadTs } from "./load-ts.mjs";

const { contactMethodFromHref, contactTargetFromHref, trackSearch, trackContactClick } =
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

test("the pre-filled message never reaches analytics", () => {
  assert.equal(contactTargetFromHref("https://wa.me/123456?text=my%20private%20words"), "wa.me/123456");
  assert.equal(contactTargetFromHref("mailto:support@playtronica.com?subject=x&body=y"), "support@playtronica.com");
});

test("contact_click goes to GA4 and Clarity with method and page", () => {
  withWindow((calls) => {
    trackContactClick("whatsapp", "https://wa.me/123456?text=secret");
    assert.deepEqual(calls.gtag, [[
      "event", "contact_click",
      { method: "whatsapp", page_path: "/site/contact/", contact_target: "wa.me/123456" },
    ]]);
    assert.deepEqual(calls.clarity[0], ["event", "contact_click_whatsapp"]);
    assert.ok(!JSON.stringify(calls).includes("secret"));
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
  trackContactClick("email", "mailto:support@playtronica.com");
  globalThis.window = {};
  try {
    trackSearch("koala", 1);
    trackContactClick("email", "mailto:support@playtronica.com");
  } finally {
    delete globalThis.window;
  }
});
