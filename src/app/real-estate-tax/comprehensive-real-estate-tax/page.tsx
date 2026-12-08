import type { Metadata } from "next";
import Link from "next/link";
import content from "@content/tools/ko/real-estate-tax/comprehensive-real-estate-tax.json";
import { renderBlocks } from "@/lib/content/renderBlocks";
import { asBlocks } from "@/lib/content/types";
import { getComprehensiveRealEstateTaxRates, getTaxDataYear } from "@/lib/rates";
import Calculator from "./Calculator";
import ShareButtons from "@/components/ShareButtons";
import AdUnit from "@/components/AdUnit";

export const metadata: Metadata = {
  title: "종합부동산세 계산기",
  description:
    "주택 공시가격 합계로 종합부동산세와 농어촌특별세를 1세대1주택 공제·세액공제까지 반영해 계산합니다.",
};

export default function ComprehensiveRealEstateTaxPage() {
  const rates = getComprehensiveRealEstateTaxRates();

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16">
      <h1 className="text-2xl font-extrabold">🏢 종합부동산세 계산기</h1>
      <ShareButtons />

      <section className="prose prose-zinc mt-6 max-w-none dark:prose-invert">
        {renderBlocks(asBlocks(content), {
          taxYear: `${getTaxDataYear()}년`,
        })}
      </section>

      <AdUnit />

      <Calculator rates={rates} />

      <section className="mt-10 text-sm text-zinc-600 dark:text-zinc-400">
        <p>
          함께 보면 좋은 계산기:{" "}
          <Link href="/real-estate-tax/capital-gains-tax" className="font-medium text-lime-600 dark:text-lime-400">
            양도소득세 계산기
          </Link>{" "}
          ·{" "}
          <Link href="/real-estate-tax" className="font-medium text-lime-600 dark:text-lime-400">
            부동산·세금 계산기 모음
          </Link>
        </p>
      </section>
    </div>
  );
}
