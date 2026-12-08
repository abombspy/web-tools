import type { Metadata } from "next";
import Link from "next/link";
import content from "@content/tools/en/living/city-gas-bill.json";
import { renderBlocks } from "@/lib/content/renderBlocks";
import { asBlocks } from "@/lib/content/types";
import { getCityGasBillRates } from "@/lib/rates";
import Calculator from "@/app/living/city-gas-bill/Calculator";
import ShareButtons from "@/components/ShareButtons";
import AdUnit from "@/components/AdUnit";

export const metadata: Metadata = {
  title: "City Gas Bill Calculator",
  description:
    "Estimate your Korean residential city gas bill from ㎥ or MJ usage, including the basic fee and VAT.",
};

export default function CityGasBillPageEn() {
  const rates = getCityGasBillRates();

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16">
      <h1 className="text-2xl font-extrabold">🔥 City Gas Bill Calculator</h1>
      <ShareButtons />

      <section className="prose prose-zinc mt-6 max-w-none dark:prose-invert">
        {renderBlocks(asBlocks(content), {
          unitPrice: `₩${rates.unitPricePerMJ}/MJ`,
          basicFee: `₩${rates.basicFee.toLocaleString()}`,
        })}
      </section>

      <AdUnit />

      <Calculator rates={rates} locale="en" />

      <section className="mt-10 text-sm text-zinc-600 dark:text-zinc-400">
        <p>
          More tools:{" "}
          <Link href="/en/living/electricity-bill" className="font-medium text-sky-600 dark:text-sky-400">
            Electricity Bill Calculator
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
