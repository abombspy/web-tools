import type { Metadata } from "next";
import Link from "next/link";
import content from "@content/tools/ko/freelancer/regional-health-insurance.json";
import { renderBlocks } from "@/lib/content/renderBlocks";
import { asBlocks } from "@/lib/content/types";
import { getRegionalHealthInsuranceRates } from "@/lib/rates";
import Calculator from "./Calculator";
import ShareButtons from "@/components/ShareButtons";
import AdUnit from "@/components/AdUnit";

export const metadata: Metadata = {
  title: "지역가입자 건강보험료 계산기",
  description:
    "프리랜서·자영업자 지역가입자의 소득·재산 기준 월 건강보험료와 장기요양보험료를 계산합니다.",
};

export default function RegionalHealthInsurancePage() {
  const rates = getRegionalHealthInsuranceRates();

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16">
      <h1 className="text-2xl font-extrabold">🩺 지역가입자 건강보험료 계산기</h1>
      <ShareButtons />

      <section className="prose prose-zinc mt-6 max-w-none dark:prose-invert">
        {renderBlocks(asBlocks(content), {
          premiumRate: `${(rates.premiumRate * 100).toFixed(2)}%`,
          minimumPremium: `${rates.minimumMonthlyPremium.toLocaleString()}원`,
          pointValue: `${rates.pointValue}원`,
          ltcRate: `${(rates.longTermCareRateOfHealthPremium * 100).toFixed(2)}%`,
        })}
      </section>

      <AdUnit />

      <Calculator rates={rates} />

      <section className="mt-10 text-sm text-zinc-600 dark:text-zinc-400">
        <p>
          함께 보면 좋은 계산기:{" "}
          <Link href="/freelancer/income-tax-estimate" className="font-medium text-rose-600 dark:text-rose-400">
            종합소득세 계산기
          </Link>{" "}
          ·{" "}
          <Link href="/freelancer" className="font-medium text-rose-600 dark:text-rose-400">
            프리랜서·사업자 계산기 모음
          </Link>
        </p>
      </section>
    </div>
  );
}
