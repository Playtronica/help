"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { DEVICE_SHOP, SHOP_HOST, SHOP_URL, withHelpUtm } from "@/lib/shop";

/**
 * The way back to the shop, on every page:
 *  - <ShopHeaderLink />  "Shop" button in the header;
 *  - <BackToShopBar />   "Back to TouchMe in the shop" when the visitor came
 *                        from a shop page (document.referrer), kept for the
 *                        browser tab session;
 *  - <ShopClickTracker /> one GA4 event for every Help → shop click.
 */

const STORAGE_KEY = "pl-shop-return";

type ShopReturn = { href: string; label: string };

/** Build the return target from a referrer. Only shop.playtronica.com counts. */
export function shopReturnFromReferrer(referrer: string): ShopReturn | null {
  let u: URL;
  try {
    u = new URL(referrer);
  } catch {
    return null;
  }
  if (u.protocol !== "https:" || u.hostname !== SHOP_HOST) return null;
  // Path only: the query of a shop URL can carry tokens we must not copy.
  const path = u.pathname;
  const product = path.match(/\/products\/([^/]+)\/?$/);
  if (product) {
    const handle = decodeURIComponent(product[1]);
    const known = Object.values(DEVICE_SHOP).find((d) => d.product.endsWith(`/products/${handle}`));
    return {
      href: `${SHOP_URL}${path}`,
      label: known ? `Back to ${known.name} in the shop` : "Back to the product in the shop",
    };
  }
  if (/\/(cart|checkouts?)(\/|$)/.test(path)) {
    return { href: `${SHOP_URL}/cart`, label: "Back to your cart" };
  }
  return { href: `${SHOP_URL}${path}`, label: "Back to the shop" };
}

export function ShopHeaderLink() {
  const pathname = usePathname() || "/";
  return (
    <a
      href={withHelpUtm(SHOP_URL, pathname)}
      data-shop-placement="header"
      className="hidden min-h-[36px] items-center whitespace-nowrap border-[1.5px] border-ink bg-ink md:inline-flex px-3 py-1.5 font-mono text-[12px] uppercase tracking-[0.06em] text-bg transition hover:border-accent hover:bg-accent"
    >
      Shop ↗
    </a>
  );
}

export function BackToShopBar() {
  const pathname = usePathname() || "/";
  const [target, setTarget] = useState<ShopReturn | null>(null);

  useEffect(() => {
    let found: ShopReturn | null = null;
    try {
      found = shopReturnFromReferrer(document.referrer);
      if (found) {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(found));
      } else {
        const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "null") as ShopReturn | null;
        // Trust the stored target only if it still points at the shop.
        if (saved && shopReturnFromReferrer(saved.href)) found = saved;
      }
    } catch {
      // Storage blocked — the bar shows on the landing page only.
    }
    setTarget(found);
  }, []);

  if (!target) return null;
  return (
    <a
      href={withHelpUtm(target.href, pathname)}
      data-shop-placement="back-bar"
      className="block bg-ink px-4 py-2.5 text-[14px] font-bold text-bg hover:bg-accent"
    >
      <span className="mx-auto block max-w-6xl">← {target.label}</span>
    </a>
  );
}

/** Sends `help_shop_click` to GA4 for every click on a shop link. */
export function ShopClickTracker() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a) return;
      let u: URL;
      try {
        u = new URL(a.href);
      } catch {
        return;
      }
      if (u.hostname !== SHOP_HOST) return;
      const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
      if (typeof gtag !== "function") return;
      gtag("event", "help_shop_click", {
        link_path: u.pathname,
        help_page: window.location.pathname,
        placement: a.dataset.shopPlacement || "article",
        transport_type: "beacon",
      });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}
