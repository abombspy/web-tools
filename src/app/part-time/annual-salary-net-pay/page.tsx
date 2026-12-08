import type { Metadata } from "next";
import Link from "next/link";
import content from "@content/tools/ko/part-time/annual-salary-net-pay.json";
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
  title: "연봉 실수령액 계산기",
  description:
    "연봉을 입력하면 4대보험과 근로소득 간이세액표 기준 소득세·지방소득세를 빼고 매달 받는 실수령액을 계산합니다.",
};

export default function AnnualSalaryNetPayPage() {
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
      <h1 className="text-2xl font-extrabold">🧮 연봉 실수령액 계산기</h1>
      <ShareButtons />

      <section className="prose prose-zinc mt-6 max-w-none dark:prose-invert">
        {renderBlocks(asBlocks(content), {
          rateYear: currentRateYear(),
          nationalPensionRate: `${(np.employeeRate * 100).toFixed(2)}%`,
          pensionBoundsLine: `${(np.monthlyIncomeFloor / 10000).toLocaleString()}만원~${(np.monthlyIncomeCeiling / 10000).toLocaleString()}만원`,
          healthInsuranceRate: `${(socialInsurance.healthInsurance.employeeRate * 100).toFixed(3)}%`,
          longTermCareRate: `${(socialInsurance.healthInsurance.longTermCareRateOfHealthPremium * 100).toFixed(2)}%`,
          employmentInsuranceRate: `${(socialInsurance.employmentInsurance.employeeRate * 100).toFixed(1)}%`,
        })}
      </section>

      <AdUnit />

      <Calculator rates={rates} />

      <section className="mt-10 text-sm text-zinc-600 dark:text-zinc-400">
        <p>
          함께 보면 좋은 계산기:{" "}
          <Link href="/part-time/part-time-wage" className="font-medium text-orange-600 dark:text-orange-400">
            알바 월급 계산기
          </Link>{" "}
          ·{" "}
          <Link href="/part-time" className="font-medium text-orange-600 dark:text-orange-400">
            알바·직장인 계산기 모음
          </Link>
        </p>
      </section>
    </div>
  );
}
