import type { Metadata } from "next";
import Link from "next/link";
import content from "@content/tools/en/living/dsr.json";
import { renderBlocks } from "@/lib/content/renderBlocks";
import { asBlocks } from "@/lib/content/types";
import { getDsrRates } from "@/lib/rates";
import Calculator from "@/app/living/dsr/Calculator";
import ShareButtons from "@/components/ShareButtons";
import AdUnit from "@/components/AdUnit";

export const metadata: Metadata = {
  title: "DSR Loan Limit Calculator",
  description:
    "Estimate your maximum mortgage under Korea's stress DSR rules from income and existing loans.",
};

export default function DsrPageEn() {
  const rates = getDsrRates();

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16">
      <h1 className="text-2xl font-extrabold">📊 DSR Loan Limit Calculator</h1>
      <ShareButtons />

      <section className="prose prose-zinc mt-6 max-w-none dark:prose-invert">
        {renderBlocks(asBlocks(content), {
          stressCapital: `${(rates.stressRate.capitalArea * 100).toFixed(2)}%p`,
          stressNonCapital: `${(rates.stressRate.nonCapitalArea * 100).toFixed(2)}%p`,
        })}
      </section>

      <AdUnit />

      <Calculator rates={rates} locale="en" />

      <section className="mt-10 text-sm text-zinc-600 dark:text-zinc-400">
        <p>
          More tools:{" "}
          <Link href="/en/living/loan-repayment" className="font-medium text-sky-600 dark:text-sky-400">
            Loan Repayment Calculator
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
