import type { Metadata } from "next";
import Link from "next/link";
import content from "@content/tools/en/part-time/annual-salary-net-pay.json";
import { renderBlocks } from "@/lib/content/renderBlocks";
import { asBlocks } from "@/lib/content/types";
import {
  currentRateYear,
  getComprehensiveIncomeTax,
  getEarnedIncomeSimplifiedTable,
  getIncomeTaxWithholding,
  getSocialInsurance,
} from "@/lib/rates";
import Calculator from "./Calculator";
import ShareButtons from "@/components/ShareButtons";
import AdUnit from "@/components/AdUnit";

export const metadata: Metadata = {
  title: "Annual Salary Take-Home Calculator",
  description:
    "Enter your annual salary to see your monthly take-home pay in Korea after the four social insurances and income tax from the official simplified withholding table.",
};

export default function AnnualSalaryNetPayPageEn() {
  const socialInsurance = getSocialInsurance();
  // 출처·검증 메모(긴 문자열)는 클라이언트로 보낼 필요가 없어 계산 파라미터만 넘긴다.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { source, verified, note, ...simplifiedTable } = getEarnedIncomeSimplifiedTable();
  const rates = {
    socialInsurance,
    localIncomeTaxRateOfIncomeTax: getIncomeTaxWithholding().localIncomeTaxRateOfIncomeTax,
    simplifiedTable,
    taxBrackets: getComprehensiveIncomeTax().brackets,
  };
  const np = socialInsurance.nationalPension;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16">
      <h1 className="text-2xl font-extrabold">🧮 Annual Salary Take-Home Calculator</h1>
      <ShareButtons />

      <section className="prose prose-zinc mt-6 max-w-none dark:prose-invert">
        {renderBlocks(asBlocks(content), {
          rateYear: currentRateYear(),
          nationalPensionRate: `${(np.employeeRate * 100).toFixed(2)}%`,
          pensionBoundsLine: `₩${np.monthlyIncomeFloor.toLocaleString()} and ₩${np.monthlyIncomeCeiling.toLocaleString()}`,
          healthInsuranceRate: `${(socialInsurance.healthInsurance.employeeRate * 100).toFixed(3)}%`,
          longTermCareRate: `${(socialInsurance.healthInsurance.longTermCareRateOfHealthPremium * 100).toFixed(2)}%`,
          employmentInsuranceRate: `${(socialInsurance.employmentInsurance.employeeRate * 100).toFixed(1)}%`,
        })}
      </section>

      <AdUnit />

      <Calculator rates={rates} />

      <section className="mt-10 text-sm text-zinc-600 dark:text-zinc-400">
        <p>
          More tools:{" "}
          <Link href="/en/part-time/part-time-wage" className="font-medium text-orange-600 dark:text-orange-400">
            Part-Time Wage Calculator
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
