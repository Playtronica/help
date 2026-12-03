/**
 * Everything about links from the Help Center to the shop lives here:
 *  - the UTM tag every Help → shop link carries, so Shopify can attribute
 *    the visit to the Help page it came from;
 *  - the shop product page of each main device.
 *
 * No prices and no product claims here — those live in the articles and in
 * the shop.
 */

export const SHOP_HOST = "shop.playtronica.com";
export const SHOP_URL = `https://${SHOP_HOST}`;

/** "/devices/biotron/" → "devices-biotron"; "/" → "home". */
export function utmCampaignForPath(helpPath: string): string {
  const clean = helpPath
    .replace(/^\/(de|es|fr|ja)(?=\/|$)/, "")
    .replace(/^\/+|\/+$/g, "")
    .replace(/\//g, "-");
  return clean || "home";
}

/**
 * Add utm_source=help&utm_medium=referral&utm_campaign=<help page> to a shop
 * URL. Other hosts are returned unchanged. Existing query parameters and the
 * #hash are kept; a utm_* parameter already present on the link wins.
 */
export function withHelpUtm(url: string, helpPath: string): string {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return url;
  }
  if (u.hostname !== SHOP_HOST) return url;
  const tags: Record<string, string> = {
    utm_source: "help",
    utm_medium: "referral",
    utm_campaign: utmCampaignForPath(helpPath),
  };
  for (const [key, value] of Object.entries(tags)) {
    if (!u.searchParams.has(key)) u.searchParams.set(key, value);
  }
  return u.toString();
}

/** Tag every shop link inside rendered article HTML. Runs once per page at build. */
export function tagShopLinksInHtml(html: string, helpPath: string): string {
  return html.replace(
    /href="(https?:\/\/shop\.playtronica\.com[^"]*)"/g,
    (_match, href: string) => {
      const tagged = withHelpUtm(href.replace(/&(amp|#x26|#38);/gi, "&"), helpPath);
      return `href="${tagged.replace(/&/g, "&amp;")}"`;
    },
  );
}

export type DeviceShopInfo = {
  name: string;
  /** Shop product page. */
  product: string;
  /** Anchor of the device on /getting-started/whats-in-the-box/. */
  boxAnchor: string;
  /** One more Help page the buyer of this device needs before paying. */
  extra?: { label: string; path: string };
};

/** The four main devices. Their Help pages get the one-line shop row. */
export const DEVICE_SHOP: Record<string, DeviceShopInfo> = {
  touchme: { name: "TouchMe", product: `${SHOP_URL}/products/touchme`, boxAnchor: "touchme" },
  playtron: { name: "Playtron", product: `${SHOP_URL}/products/playtron`, boxAnchor: "playtron" },
  biotron: {
    name: "Biotron",
    product: `${SHOP_URL}/products/biotron`,
    boxAnchor: "biotron",
    // Biotron ships without a USB cable (whats-in-the-box.md); which cable
    // fits depends on the computer, so link to the cables guide, not one product.
    extra: { label: "USB cable not included", path: "/getting-started/accessories/#cables" },
  },
  orbita: { name: "Orbita", product: `${SHOP_URL}/products/orbita`, boxAnchor: "orbita" },
};

/**
 * Shop product handle → the Help device pages of that product. A bundle lists
 * its devices. A product that is not here (accessories, sets of everything)
 * gets no device line on the Help home.
 */
export const SHOP_PRODUCT_DEVICES: Record<string, string[]> = {
  touchme: ["touchme"],
  playtron: ["playtron"],
  biotron: ["biotron"],
  orbita: ["orbita"],
  "biotron-starter-kit": ["biotron"],
  "black-biotron-starter-kit": ["biotron"],
  "playtron-touchme-bundle": ["touchme", "playtron"],
  "black-playtron-touchme-bundle": ["touchme", "playtron"],
};
