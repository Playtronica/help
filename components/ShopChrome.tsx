"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { canonicalPath, langFromPath, localizedPath } from "@/lib/i18n";
import { DEVICE_SHOP, SHOP_HOST, SHOP_URL, withHelpUtm } from "@/lib/shop";

/**
 * The way back to the shop.
 *
 * A visitor who arrives from shop.playtronica.com (document.referrer) is a
 * buyer with a question: they get one filled bar "Back to <product> in the
 * shop" and the buyer's links. Everyone else gets the owner's view. The two
 * are never shown together, and a screen has one filled button.
 */

const STORAGE_KEY = "pl-shop-return";
const LINK = "text-accent hover:underline";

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

/**
 * `?from=<product handle>` on the landing URL names the product page exactly.
 * Browsers send only the origin as the cross-origin referrer, so without this
 * parameter (set by the shop theme) we know "from the shop", not which product.
 */
function shopReturnFromQuery(search: string): ShopReturn | null {
  const handle = new URLSearchParams(search).get("from");
  if (!handle || !/^[a-z0-9][a-z0-9-]{0,80}$/.test(handle)) return null;
  return shopReturnFromReferrer(`${SHOP_URL}/products/${handle}`);
}

/** Where the visitor came from in the shop, or null. Kept for the browser tab. */
function useShopReturn(): ShopReturn | null {
  const [target, setTarget] = useState<ShopReturn | null>(null);
  useEffect(() => {
    let found: ShopReturn | null = null;
    try {
      found = shopReturnFromQuery(window.location.search) || shopReturnFromReferrer(document.referrer);
      if (found) {
        sessionStorage.setItem(STORAGE_KEY, found.href);
      } else {
        // Rebuild from the stored address: never trust a stored label.
        found = shopReturnFromReferrer(sessionStorage.getItem(STORAGE_KEY) || "");
      }
    } catch {
      // Storage blocked — the buyer's view shows on the landing page only.
    }
    setTarget(found);
  }, []);
  return target;
}

/** Quiet "Shop" link in the header (desktop). */
export function ShopHeaderLink() {
  const pathname = usePathname() || "/";
  return (
    <a
      href={withHelpUtm(SHOP_URL, pathname)}
      data-shop-placement="header"
      className="hidden whitespace-nowrap px-1 font-mono text-[12px] uppercase tracking-[0.06em] text-ink hover:text-accent md:inline-block"
    >
      Shop ↗
    </a>
  );
}

/** The one filled element for a visitor who came from the shop. */
export function BackToShopBar() {
  const pathname = usePathname() || "/";
  let target = useShopReturn();
  if (!target) return null;
  // The shop told us only "from the shop". On a device page, that device is the product.
  const device = DEVICE_SHOP[canonicalPath(pathname).match(/^\/devices\/([^/]+)\/?$/)?.[1] || ""];
  if (device && target.href === `${SHOP_URL}/`) {
    target = { href: device.product, label: `Back to ${device.name} in the shop` };
  }
  return (
    <a
      href={withHelpUtm(target.href, pathname)}
      data-shop-placement="back-bar"
      className="block bg-ink px-4 py-3 text-[15px] font-bold text-bg hover:bg-accent"
    >
      <span className="mx-auto block max-w-6xl">← {target.label}</span>
    </a>
  );
}

/**
 * Home, under the headline. From the shop: the answers a buyer needs before
 * paying, as one line of links. Otherwise: `owner` (the owner shortcuts).
 */
export function HomeIntro({ owner }: { owner: React.ReactNode }) {
  const pathname = usePathname() || "/";
  const lp = (path: string) => localizedPath(langFromPath(pathname), path);
  const fromShop = useShopReturn() !== null;
  const compare = (
    <Link href={lp("/devices/compare/")} className={`${LINK} font-semibold`}>
      Compare devices →
    </Link>
  );
  if (!fromShop) {
    return (
      <>
        {owner}
        <p className="mt-5 text-[16px] leading-relaxed">
          <span className="text-ink-soft">Choosing a device?</span> {compare}
        </p>
      </>
    );
  }
  return (
    <div className="mt-5 space-y-2 text-[16px] leading-relaxed">
      <p>
        <span className="text-ink-soft">Before you pay:</span>{" "}
        <Link href={lp("/orders/shipping-delivery/")} className={`${LINK} font-semibold`}>Delivery</Link>
        {" · "}
        <Link href={lp("/orders/returns-refunds/")} className={`${LINK} font-semibold`}>Returns</Link>
        {" · "}
        <Link href={lp("/software/mobile/")} className={`${LINK} font-semibold`}>Phone</Link>
        {" · "}
        <Link href={lp("/getting-started/whats-in-the-box/")} className={`${LINK} font-semibold`}>In the box</Link>
      </p>
      <p>
        <span className="text-ink-soft">Not sure which device?</span> {compare}
      </p>
    </div>
  );
}

/**
 * One line at the top of a main device page. From the shop the back bar is
 * the button, so the line is links only; otherwise it carries the one shop
 * button of the screen.
 */
export function DeviceShopLine({ slug }: { slug: string }) {
  const pathname = usePathname() || "/";
  const lp = (path: string) => localizedPath(langFromPath(pathname), path);
  const fromShop = useShopReturn() !== null;
  const d = DEVICE_SHOP[slug];
  if (!d) return null;
  const helpPath = `/devices/${slug}/`;
  return (
    <p className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[15px]" data-pagefind-ignore>
      {!fromShop && (
        <a
          href={withHelpUtm(d.product, helpPath)}
          data-shop-placement="device-line"
          className="inline-flex min-h-[44px] items-center whitespace-nowrap bg-ink px-4 py-2 font-mono text-[13px] uppercase tracking-[0.06em] text-white hover:bg-accent"
        >
          See {d.name} in the shop →
        </a>
      )}
      <span>
        <Link href={`${lp("/getting-started/whats-in-the-box/")}#${d.boxAnchor}`} className={LINK}>
          In the box
        </Link>
        {d.extra && (
          <>
            {" · "}
            <Link href={lp(d.extra.path)} className={LINK}>{d.extra.label}</Link>
          </>
        )}
        {fromShop && (
          <>
            {" · "}
            <Link href={lp("/software/mobile/")} className={LINK}>Works with my phone?</Link>
          </>
        )}
        {" · "}
        <Link href={lp("/devices/compare/")} className={LINK}>Compare devices</Link>
      </span>
    </p>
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
    // auxclick: middle button opens the shop in a new tab.
    const onAux = (e: MouseEvent) => {
      if (e.button === 1) onClick(e);
    };
    document.addEventListener("click", onClick);
    document.addEventListener("auxclick", onAux);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("auxclick", onAux);
    };
  }, []);
  return null;
}
