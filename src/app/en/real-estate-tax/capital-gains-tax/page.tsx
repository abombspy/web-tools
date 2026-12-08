import type { Metadata } from "next";
import Link from "next/link";
import content from "@content/tools/en/real-estate-tax/capital-gains-tax.json";
import { renderBlocks } from "@/lib/content/renderBlocks";
import { asBlocks } from "@/lib/content/types";
import { getCapitalGainsTaxRates } from "@/lib/rates";
import Calculator from "@/app/real-estate-tax/capital-gains-tax/Calculator";
import ShareButtons from "@/components/ShareButtons";
import AdUnit from "@/components/AdUnit";

export const metadata: Metadata = {
  title: "Capital Gains Tax Calculator",
  description:
    "Calculate Korean capital gains tax on a home sale with the one-home exemption, holding deduction and multi-home surcharge.",
};

export default function CapitalGainsTaxPageEn() {
  const rates = getCapitalGainsTaxRates();
  const [sy, sm, sd] = rates.multiHomeSurcharge.from.split("-").map(Number);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16">
      <h1 className="text-2xl font-extrabold">💸 Capital Gains Tax Calculator</h1>
      <ShareButtons />

      <section className="prose prose-zinc mt-6 max-w-none dark:prose-invert">
        {renderBlocks(asBlocks(content), {
          surchargeFrom: new Date(Date.UTC(sy, sm - 1, sd)).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }),
        })}
      </section>

      <AdUnit />

      <Calculator rates={rates} locale="en" />

      <section className="mt-10 text-sm text-zinc-600 dark:text-zinc-400">
        <p>
          More tools:{" "}
          <Link href="/en/real-estate-tax/comprehensive-real-estate-tax" className="font-medium text-lime-600 dark:text-lime-400">
            Comprehensive Real Estate Tax Calculator
          </Link>{" "}
          ·{" "}
          <Link href="/en/living/acquisition-tax" className="font-medium text-lime-600 dark:text-lime-400">
            Acquisition Tax Calculator
          </Link>{" "}
          ·{" "}
          <Link href="/en/real-estate-tax" className="font-medium text-lime-600 dark:text-lime-400">
            Property & Tax
          </Link>
        </p>
      </section>
    </div>
  );
}
