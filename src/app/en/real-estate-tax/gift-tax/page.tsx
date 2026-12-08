import type { Metadata } from "next";
import Link from "next/link";
import content from "@content/tools/en/real-estate-tax/gift-tax.json";
import { renderBlocks } from "@/lib/content/renderBlocks";
import { asBlocks } from "@/lib/content/types";
import { getGiftTaxRates } from "@/lib/rates";
import Calculator from "@/app/real-estate-tax/gift-tax/Calculator";
import ShareButtons from "@/components/ShareButtons";
import AdUnit from "@/components/AdUnit";

export const metadata: Metadata = {
  title: "Gift Tax Calculator",
  description:
    "Calculate Korean gift tax with relationship deductions, 10-year aggregation, marriage/childbirth deduction and filing credit.",
};

export default function GiftTaxPageEn() {
  const rates = getGiftTaxRates();

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16">
      <h1 className="text-2xl font-extrabold">🎁 Gift Tax Calculator</h1>
      <ShareButtons />

      <section className="prose prose-zinc mt-6 max-w-none dark:prose-invert">
        {renderBlocks(asBlocks(content))}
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
