import type { Metadata } from "next";
import Link from "next/link";
import content from "@content/tools/en/part-time/year-end-tax-settlement.json";
import { renderBlocks } from "@/lib/content/renderBlocks";
import { asBlocks } from "@/lib/content/types";
import { getComprehensiveIncomeTax, getEarnedIncomeSimplifiedTable, getIncomeTaxWithholding, getSocialInsurance, getTaxDataYear, getYearEndTaxSettlementRates } from "@/lib/rates";
import Calculator from "@/app/part-time/year-end-tax-settlement/Calculator";
import ShareButtons from "@/components/ShareButtons";
import AdUnit from "@/components/AdUnit";

export const metadata: Metadata = {
  title: "Year-End Tax Settlement Preview",
  description:
    "Preview your Korean year-end tax settlement refund or additional payment from salary, family and deductions.",
};

export default function YearEndTaxSettlementPageEn() {
  // 연말정산은 "지난해 귀속"을 다루지만 요율 데이터는 tax.json에 실제로 있는 최신 연도를 쓴다.
  // 4대보험도 같은 연도 기준으로 맞춘다.
  const year = getTaxDataYear();
  const rates = {
    settlement: getYearEndTaxSettlementRates(year),
    socialInsurance: getSocialInsurance(year),
    simplifiedTable: getEarnedIncomeSimplifiedTable(year),
    taxBrackets: getComprehensiveIncomeTax(year).brackets,
    localIncomeTaxRate: getIncomeTaxWithholding(year).localIncomeTaxRateOfIncomeTax,
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16">
      <h1 className="text-2xl font-extrabold">🧾 Year-End Tax Settlement Preview</h1>
      <ShareButtons />

      <section className="prose prose-zinc mt-6 max-w-none dark:prose-invert">
        {renderBlocks(asBlocks(content), {
          taxYear: year,
        })}
      </section>

      <AdUnit />

      <Calculator rates={rates} locale="en" />

      <section className="mt-10 text-sm text-zinc-600 dark:text-zinc-400">
        <p>
          More tools:{" "}
          <Link href="/en/part-time/annual-salary-net-pay" className="font-medium text-orange-600 dark:text-orange-400">
            Annual Salary Net Pay Calculator
          </Link>{" "}
          ·{" "}
          <Link href="/en/part-time" className="font-medium text-orange-600 dark:text-orange-400">
            Work & Pay
          </Link>
        </p>
      </section>
    </div>
  );
}
