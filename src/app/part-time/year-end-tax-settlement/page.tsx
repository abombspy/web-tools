import type { Metadata } from "next";
import Link from "next/link";
import content from "@content/tools/ko/part-time/year-end-tax-settlement.json";
import { renderBlocks } from "@/lib/content/renderBlocks";
import { asBlocks } from "@/lib/content/types";
import { getComprehensiveIncomeTax, getEarnedIncomeSimplifiedTable, getIncomeTaxWithholding, getSocialInsurance, getTaxDataYear, getYearEndTaxSettlementRates } from "@/lib/rates";
import Calculator from "./Calculator";
import ShareButtons from "@/components/ShareButtons";
import AdUnit from "@/components/AdUnit";

export const metadata: Metadata = {
  title: "연말정산 미리보기",
  description:
    "총급여·가족·카드 사용액·연금저축·월세·의료비를 넣어 연말정산 환급액이나 추가 납부액을 미리 계산합니다.",
};

export default function YearEndTaxSettlementPage() {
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
      <h1 className="text-2xl font-extrabold">🧾 연말정산 미리보기</h1>
      <ShareButtons />

      <section className="prose prose-zinc mt-6 max-w-none dark:prose-invert">
        {renderBlocks(asBlocks(content), {
          taxYear: `${year}년`,
        })}
      </section>

      <AdUnit />

      <Calculator rates={rates} />

      <section className="mt-10 text-sm text-zinc-600 dark:text-zinc-400">
        <p>
          함께 보면 좋은 계산기:{" "}
          <Link href="/part-time/annual-salary-net-pay" className="font-medium text-orange-600 dark:text-orange-400">
            연봉 실수령액 계산기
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
