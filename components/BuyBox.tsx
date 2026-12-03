import Link from "next/link";
import { localizedPath, type Lang } from "@/lib/i18n";
import { DEVICE_SHOP, withHelpUtm } from "@/lib/shop";
import { DeviceShopLine } from "@/components/ShopChrome";

/**
 * The shop line at the top of a page in the devices section:
 *  - a main device page: one shop button and two or three text links;
 *  - the comparison page: the four devices in the shop, as text links;
 *  - any other device page: a link to the comparison.
 */
export function BuyBox({ lang, slug }: { lang: Lang; slug: string }) {
  if (DEVICE_SHOP[slug]) return <DeviceShopLine slug={slug} />;

  if (slug === "compare") {
    return (
      <p className="mt-4 text-[15px]" data-pagefind-ignore>
        <span className="text-ink-soft">In the shop:</span>{" "}
        {Object.values(DEVICE_SHOP).map((d, i) => (
          <span key={d.name}>
            {i > 0 && " · "}
            <a
              href={withHelpUtm(d.product, "/devices/compare/")}
              data-shop-placement="compare-line"
              className="font-semibold text-accent hover:underline"
            >
              {d.name}
            </a>
          </span>
        ))}
      </p>
    );
  }

  return (
    <p className="mt-4 text-[15px]">
      <Link href={localizedPath(lang, "/devices/compare/")} className="text-accent hover:underline">
        Compare devices →
      </Link>
    </p>
  );
}
