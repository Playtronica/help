import Link from "next/link";
import { localizedPath, type Lang } from "@/lib/i18n";
import { DEVICE_SHOP, HOME_CHOICES, withHelpUtm } from "@/lib/shop";
import { DeviceChoices } from "@/components/DeviceChoices";

/**
 * "Do not have one yet?" block at the top of a device page: what the device
 * is, a button to the shop, the bundle, what is in the box, and the
 * comparison page. Shown on the four main device pages. Other pages in the
 * devices section get the one-line comparison link only.
 */
export function BuyBox({ lang, slug }: { lang: Lang; slug: string }) {
  const lp = (path: string) => localizedPath(lang, path);
  const helpPath = `/devices/${slug}/`;
  const d = DEVICE_SHOP[slug];

  if (!d) {
    if (slug === "compare") {
      return (
        <aside aria-label="Where to buy" data-pagefind-ignore className="mt-5">
          <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.1em] text-ink-soft">
            Each device in the shop
          </div>
          <DeviceChoices lang={lang} slugs={HOME_CHOICES} helpPath={helpPath} />
        </aside>
      );
    }
    return (
      <p className="mt-4 font-mono text-[12px] uppercase tracking-[0.06em] text-ink-soft">
        <Link href={lp("/devices/compare/")} className="text-accent hover:underline">
          📊 Compare all devices →
        </Link>
      </p>
    );
  }

  return (
    <aside
      aria-label={`Buy ${d.name}`}
      data-pagefind-ignore
      className="mt-5 border-[1.5px] border-rule bg-white p-4 md:p-5"
    >
      <div className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-soft">
        Do not have one yet?
      </div>
      <div className="mt-2 flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-6">
        <p className="text-[15px] leading-snug">
          <strong>{d.what}</strong> <span className="text-ink-soft">{d.note}</span>
        </p>
        <a
          href={withHelpUtm(d.product, helpPath)}
          data-shop-placement="buy-box"
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center border-[1.5px] border-rule bg-ink px-4 py-2 font-mono text-[13px] uppercase tracking-[0.06em] text-white transition hover:-translate-x-[1px] hover:-translate-y-[1px] hover:shadow-block-sm"
        >
          See {d.name} in the shop →
        </a>
      </div>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 border-t border-rule-soft pt-3 text-[14px]">
        {d.bundle && (
          <a href={withHelpUtm(d.bundle.url, helpPath)} className="text-accent hover:underline">
            {d.bundle.label}
          </a>
        )}
        {d.extra && (
          <a href={withHelpUtm(d.extra.url, helpPath)} className="text-accent hover:underline">
            {d.extra.label}
          </a>
        )}
        <Link href={lp("/software/mobile/")} className="text-accent hover:underline">
          Works with my phone?
        </Link>
        <Link
          href={`${lp("/getting-started/whats-in-the-box/")}#${d.boxAnchor}`}
          className="text-accent hover:underline"
        >
          What is in the box
        </Link>
        <Link href={lp("/devices/compare/")} className="text-accent hover:underline">
          Compare all devices
        </Link>
      </div>
    </aside>
  );
}
