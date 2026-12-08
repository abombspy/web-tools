import type { Metadata } from "next";
import Link from "next/link";
import content from "@content/tools/en/freelancer/regional-health-insurance.json";
import { renderBlocks } from "@/lib/content/renderBlocks";
import { asBlocks } from "@/lib/content/types";
import { getRegionalHealthInsuranceRates } from "@/lib/rates";
import Calculator from "@/app/freelancer/regional-health-insurance/Calculator";
import ShareButtons from "@/components/ShareButtons";
import AdUnit from "@/components/AdUnit";

export const metadata: Metadata = {
  title: "Regional Health Insurance Calculator",
  description:
    "Estimate monthly National Health Insurance premiums for freelancers and the self-employed from income and property.",
};

export default function RegionalHealthInsurancePageEn() {
  const rates = getRegionalHealthInsuranceRates();

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16">
      <h1 className="text-2xl font-extrabold">🩺 Regional Health Insurance Calculator</h1>
      <ShareButtons />

      <section className="prose prose-zinc mt-6 max-w-none dark:prose-invert">
        {renderBlocks(asBlocks(content), {
          premiumRate: `${(rates.premiumRate * 100).toFixed(2)}%`,
          minimumPremium: `₩${rates.minimumMonthlyPremium.toLocaleString()}`,
          pointValue: `₩${rates.pointValue}`,
          ltcRate: `${(rates.longTermCareRateOfHealthPremium * 100).toFixed(2)}%`,
        })}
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
