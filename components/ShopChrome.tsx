"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { langFromPath, localizedPath } from "@/lib/i18n";
import { DEVICE_SHOP, SHOP_HOST, SHOP_PRODUCT_DEVICES, SHOP_URL, withHelpUtm } from "@/lib/shop";

/**
 * What a visitor from the shop sees.
 *
 * Help opens from the shop in a new tab, so nobody needs a "back" button.
 * What they need is their own device: a visitor who came from a product page
 * gets one line with that device's pages, instead of the general home.
 */

const STORAGE_KEY = "pl-shop-visit";
const LINK = "text-accent hover:underline";
const HANDLE = /^[a-z0-9][a-z0-9-]{0,80}$/;

/** `devices` — Help device slugs of the product page the visitor came from. */
type ShopVisit = { devices: string[] };

/** "" = from the shop, product unknown; "<handle>" = from that product page. */
function visitFromHandle(handle: string): ShopVisit {
  return { devices: SHOP_PRODUCT_DEVICES[handle] || [] };
}

/** Product handle from a shop referrer; "" for any other shop page; null if not the shop. */
export function shopHandleFromReferrer(referrer: string): string | null {
  let u: URL;
  try {
    u = new URL(referrer);
  } catch {
    return null;
  }
  if (u.protocol !== "https:" || u.hostname !== SHOP_HOST) return null;
  const handle = u.pathname.match(/\/products\/([^/]+)\/?$/)?.[1] || "";
  return HANDLE.test(handle) ? handle : "";
}

/**
 * `?from=<product handle>` on the landing URL names the product page exactly.
 * Browsers send only the origin as the cross-origin referrer, so without this
 * parameter (set by the shop theme) we know "from the shop", not which product.
 */
function shopHandleFromQuery(search: string): string | null {
  const handle = new URLSearchParams(search).get("from");
  return handle && HANDLE.test(handle) ? handle : null;
}

/** The visit from the shop, or null. Kept for the browser tab. */
function useShopVisit(): ShopVisit | null {
  const [visit, setVisit] = useState<ShopVisit | null>(null);
  useEffect(() => {
    let handle: string | null = null;
    try {
      handle = shopHandleFromQuery(window.location.search) ?? shopHandleFromReferrer(document.referrer);
      if (handle !== null) {
        sessionStorage.setItem(STORAGE_KEY, handle);
      } else {
        const stored = sessionStorage.getItem(STORAGE_KEY);
        if (stored !== null && (stored === "" || HANDLE.test(stored))) handle = stored;
      }
    } catch {
      // Storage blocked — the buyer's view shows on the landing page only.
    }
    setVisit(handle === null ? null : visitFromHandle(handle));
  }, []);
  return visit;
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

/**
 * Home, under the headline.
 *  - from a product page in the shop: one line with that device's pages
 *    (for a bundle — the devices in it), then delivery and returns;
 *  - from the shop, product unknown: the answers a buyer needs before paying;
 *  - everyone else: `owner` (the owner shortcuts).
 */
export function HomeIntro({ owner }: { owner: React.ReactNode }) {
  const pathname = usePathname() || "/";
  const lp = (path: string) => localizedPath(langFromPath(pathname), path);
  const visit = useShopVisit();
  const strong = `${LINK} font-semibold`;
  const compare = (
    <Link href={lp("/devices/compare/")} className={strong}>
      Compare devices →
    </Link>
  );
  if (!visit) {
    return (
      <>
        {owner}
        <p className="mt-5 text-[16px] leading-relaxed">
          <span className="text-ink-soft">Choosing a device?</span> {compare}
        </p>
      </>
    );
  }
  const devices = visit.devices.map((slug) => ({ slug, ...DEVICE_SHOP[slug] })).filter((d) => d.name);
  const one = devices.length === 1 ? devices[0] : null;
  const delivery = (
    <>
      <Link href={lp("/orders/shipping-delivery/")} className={strong}>Delivery</Link>
      {" · "}
      <Link href={lp("/orders/returns-refunds/")} className={strong}>Returns</Link>
    </>
  );
  if (devices.length === 0) {
    return (
      <div className="mt-5 space-y-2 text-[16px] leading-relaxed">
        <p>
          <span className="text-ink-soft">Before you pay:</span> {delivery}
          {" · "}
          <Link href={lp("/software/mobile/")} className={strong}>Phone</Link>
          {" · "}
          <Link href={lp("/getting-started/whats-in-the-box/")} className={strong}>In the box</Link>
        </p>
        <p>
          <span className="text-ink-soft">Not sure which device?</span> {compare}
        </p>
      </div>
    );
  }
  return (
    <div className="mt-5 space-y-2 text-[16px] leading-relaxed" data-shop-visit={visit.devices.join(" ")}>
      <p>
        <span className="font-bold">{one ? `${one.name}:` : "Your bundle:"}</span>{" "}
        {devices.map((d) => (
          <span key={d.slug}>
            <Link href={lp(`/devices/${d.slug}/`)} className={strong}>
              {one ? "Guide" : `${d.name} guide`}
            </Link>
            {" · "}
          </span>
        ))}
        <Link
          href={`${lp("/getting-started/whats-in-the-box/")}${one ? `#${one.boxAnchor}` : ""}`}
          className={strong}
        >
          In the box
        </Link>
        {" · "}
        <Link href={lp("/software/mobile/")} className={strong}>Works with my phone?</Link>
        {" · "}
        <Link href={lp("/devices/compare/")} className={strong}>Compare</Link>
      </p>
      <p>
        <span className="text-ink-soft">Before you pay:</span> {delivery}
      </p>
    </div>
  );
}

/** One line at the top of a main device page: the shop button and two or three links. */
export function DeviceShopLine({ slug }: { slug: string }) {
  const pathname = usePathname() || "/";
  const lp = (path: string) => localizedPath(langFromPath(pathname), path);
  const fromShop = useShopVisit() !== null;
  const d = DEVICE_SHOP[slug];
  if (!d) return null;
  const helpPath = `/devices/${slug}/`;
  return (
    <p className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[15px]" data-pagefind-ignore>
      <a
        href={withHelpUtm(d.product, helpPath)}
        data-shop-placement="device-line"
        className="inline-flex min-h-[44px] items-center whitespace-nowrap bg-ink px-4 py-2 font-mono text-[13px] uppercase tracking-[0.06em] text-white hover:bg-accent"
      >
        See {d.name} in the shop →
      </a>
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
