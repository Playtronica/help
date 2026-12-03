/**
 * Everything about links from the Help Center to the shop lives here:
 *  - the UTM tag every Help → shop link carries, so Shopify can attribute
 *    the visit to the Help page it came from;
 *  - the short "do not have one yet?" facts shown on the homepage and at the
 *    top of the four main device pages.
 *
 * Facts in DEVICE_SHOP repeat what the published articles already say
 * (content/en/devices/*.md, getting-started/whats-in-the-box.md). No prices
 * here — prices are live in the shop.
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
      const tagged = withHelpUtm(href.replace(/&amp;/g, "&"), helpPath);
      return `href="${tagged.replace(/&/g, "&amp;")}"`;
    },
  );
}

export type DeviceShopInfo = {
  name: string;
  emoji: string;
  /** Shop product page. */
  product: string;
  /** One sentence: what the device does. */
  what: string;
  /** What ships in the box, as the published articles state it. */
  note: string;
  /** A bundle or kit the device article already links to. Omitted when the
   *  shop has no live bundle for the device (Orbita, checked 2026-12-03). */
  bundle?: { label: string; url: string };
  /** One more link the buyer of this device needs before paying. */
  extra?: { label: string; url: string };
  /** Anchor of the device on /getting-started/whats-in-the-box/. */
  boxAnchor: string;
};

export const DEVICE_SHOP: Record<string, DeviceShopInfo> = {
  touchme: {
    name: "TouchMe",
    emoji: "👐",
    product: `${SHOP_URL}/products/touchme`,
    what: "Touch two gold pads with bare skin, and a note plays.",
    note: "White or Black (Limited). The box includes a USB cable.",
    bundle: {
      label: "Playtron + TouchMe bundle",
      url: `${SHOP_URL}/products/playtron-touchme-bundle`,
    },
    boxAnchor: "touchme",
  },
  playtron: {
    name: "Playtron",
    emoji: "🍉",
    product: `${SHOP_URL}/products/playtron`,
    what: "Clip wires to fruit, plants, or water. Touch the object, and a note plays.",
    note: "White or Black (Limited). The box includes a USB cable and 20 alligator-clip cables.",
    bundle: {
      label: "Playtron + TouchMe bundle",
      url: `${SHOP_URL}/products/playtron-touchme-bundle`,
    },
    boxAnchor: "playtron",
  },
  biotron: {
    name: "Biotron",
    emoji: "🌿",
    product: `${SHOP_URL}/products/biotron`,
    what: "Clip two contacts to a houseplant. The plant plays the music.",
    note: "The box includes two contacts on cables. A USB cable is not included.",
    bundle: {
      label: "Biotron Starter Kit",
      url: `${SHOP_URL}/products/biotron-starter-kit`,
    },
    extra: { label: "USB-C data cable", url: `${SHOP_URL}/products/usb-c-cable-1m` },
    boxAnchor: "biotron",
  },
  orbita: {
    name: "Orbita",
    emoji: "🌀",
    product: `${SHOP_URL}/products/orbita`,
    what: "A rotating MIDI sequencer. Place coloured magnets on the disc to build rhythms and melodies.",
    note: "The box includes a USB cable and coloured magnets. Orbita needs a sound source.",
    boxAnchor: "orbita",
  },
};

/** The devices shown on the homepage and at the top of the comparison page. */
export const HOME_CHOICES = ["touchme", "playtron", "biotron", "orbita"] as const;
