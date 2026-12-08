import type { Metadata } from "next";
import Link from "next/link";
import content from "@content/tools/en/freelancer/interim-income-tax.json";
import { renderBlocks } from "@/lib/content/renderBlocks";
import { asBlocks } from "@/lib/content/types";
import { getInterimIncomeTaxRates } from "@/lib/rates";
import Calculator from "@/app/freelancer/interim-income-tax/Calculator";
import ShareButtons from "@/components/ShareButtons";
import AdUnit from "@/components/AdUnit";

export const metadata: Metadata = {
  title: "Interim Income Tax Calculator",
  description:
    "Estimate Korea's November interim income tax prepayment, the small-amount exemption and installment options.",
};

export default function InterimIncomeTaxPageEn() {
  const rates = getInterimIncomeTaxRates();

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16">
      <h1 className="text-2xl font-extrabold">🗓️ Interim Income Tax Calculator</h1>
      <ShareButtons />

      <section className="prose prose-zinc mt-6 max-w-none dark:prose-invert">
        {renderBlocks(asBlocks(content))}
      </section>

      <AdUnit />

      <Calculator rates={rates} locale="en" />

      <section className="mt-10 text-sm text-zinc-600 dark:text-zinc-400">
        <p>
          More tools:{" "}
          <Link href="/en/freelancer/income-tax-estimate" className="font-medium text-rose-600 dark:text-rose-400">
            Income Tax Estimate
          </Link>{" "}
          ·{" "}
          <Link href="/en/freelancer" className="font-medium text-rose-600 dark:text-rose-400">
            Freelance & Tax
          </Link>
        </p>
      </section>
    </div>
  );
}
