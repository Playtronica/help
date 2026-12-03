import Link from "next/link";
import { localizedPath, type Lang } from "@/lib/i18n";
import { DEVICE_SHOP, withHelpUtm } from "@/lib/shop";

/**
 * Compact device list with a shop button per device. Used on the homepage
 * ("Choosing a device?") and at the top of the comparison page.
 */
export function DeviceChoices({
  lang,
  slugs,
  helpPath,
}: {
  lang: Lang;
  slugs: readonly string[];
  /** The Help page this list sits on — becomes utm_campaign. */
  helpPath: string;
}) {
  return (
    <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
      {slugs.map((slug) => {
        const d = DEVICE_SHOP[slug];
        if (!d) return null;
        return (
          <li
            key={slug}
            className="flex items-center gap-3 border-[1.5px] border-rule bg-white p-3"
          >
            <div className="min-w-0 flex-1">
              <Link
                href={localizedPath(lang, `/devices/${slug}/`)}
                className="font-bold leading-tight text-accent hover:underline"
              >
                <span className="mr-1.5">{d.emoji}</span>
                {d.name}
              </Link>
              <p className="mt-1 text-[14px] leading-snug text-ink-soft">{d.what}</p>
            </div>
            <a
              href={withHelpUtm(d.product, helpPath)}
              aria-label={`See ${d.name} in the shop`}
              data-shop-placement="device-list"
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center border-[1.5px] border-rule bg-ink px-3 py-1.5 font-mono text-[12px] uppercase tracking-[0.06em] text-white no-underline transition hover:-translate-x-[1px] hover:-translate-y-[1px] hover:shadow-block-sm"
            >
              Shop →
            </a>
          </li>
        );
      })}
    </ul>
  );
}
