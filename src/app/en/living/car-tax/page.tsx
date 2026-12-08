import type { Metadata } from "next";
import Link from "next/link";
import content from "@content/tools/en/living/car-tax.json";
import { renderBlocks } from "@/lib/content/renderBlocks";
import { asBlocks } from "@/lib/content/types";
import { currentRateYear, getCarTaxRates } from "@/lib/rates";
import Calculator from "@/app/living/car-tax/Calculator";
import ShareButtons from "@/components/ShareButtons";
import AdUnit from "@/components/AdUnit";

export const metadata: Metadata = {
  title: "Car Tax Calculator",
  description:
    "Calculate Korean car tax by engine size and vehicle age, plus the January lump-sum discount.",
};

export default function CarTaxPageEn() {
  const rates = getCarTaxRates();

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16">
      <h1 className="text-2xl font-extrabold">🚗 Car Tax Calculator</h1>
      <ShareButtons />

      <section className="prose prose-zinc mt-6 max-w-none dark:prose-invert">
        {renderBlocks(asBlocks(content))}
      </section>

      <AdUnit />

      <Calculator rates={rates} defaultTaxYear={Number(currentRateYear())} locale="en" />

      <section className="mt-10 text-sm text-zinc-600 dark:text-zinc-400">
        <p>
          More tools:{" "}
          <Link href="/en/living/city-gas-bill" className="font-medium text-sky-600 dark:text-sky-400">
            City Gas Bill Calculator
          </Link>{" "}
          ·{" "}
          <Link href="/en/living" className="font-medium text-sky-600 dark:text-sky-400">
            Housing & Bills
          </Link>
        </p>
      </section>
    </div>
  );
}
