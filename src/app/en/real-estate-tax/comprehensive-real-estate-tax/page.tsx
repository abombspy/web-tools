import type { Metadata } from "next";
import Link from "next/link";
import content from "@content/tools/en/real-estate-tax/comprehensive-real-estate-tax.json";
import { renderBlocks } from "@/lib/content/renderBlocks";
import { asBlocks } from "@/lib/content/types";
import { getComprehensiveRealEstateTaxRates, getTaxDataYear } from "@/lib/rates";
import Calculator from "@/app/real-estate-tax/comprehensive-real-estate-tax/Calculator";
import ShareButtons from "@/components/ShareButtons";
import AdUnit from "@/components/AdUnit";

export const metadata: Metadata = {
  title: "Comprehensive Real Estate Tax Calculator",
  description:
    "Estimate Korea's comprehensive real estate tax on homes from official prices, with one-home deductions and credits.",
};

export default function ComprehensiveRealEstateTaxPageEn() {
  const rates = getComprehensiveRealEstateTaxRates();

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16">
      <h1 className="text-2xl font-extrabold">🏢 Comprehensive Real Estate Tax Calculator</h1>
      <ShareButtons />

      <section className="prose prose-zinc mt-6 max-w-none dark:prose-invert">
        {renderBlocks(asBlocks(content), {
          taxYear: getTaxDataYear(),
        })}
      </section>

      <AdUnit />

      <Calculator rates={rates} locale="en" />

      <section className="mt-10 text-sm text-zinc-600 dark:text-zinc-400">
        <p>
          More tools:{" "}
          <Link href="/en/real-estate-tax/capital-gains-tax" className="font-medium text-lime-600 dark:text-lime-400">
            Capital Gains Tax Calculator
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
