import type { Metadata } from "next";
import Link from "next/link";
import content from "@content/tools/ko/living/car-tax.json";
import { renderBlocks } from "@/lib/content/renderBlocks";
import { asBlocks } from "@/lib/content/types";
import { currentRateYear, getCarTaxRates } from "@/lib/rates";
import Calculator from "./Calculator";
import ShareButtons from "@/components/ShareButtons";
import AdUnit from "@/components/AdUnit";

export const metadata: Metadata = {
  title: "자동차세 계산기",
  description:
    "배기량·연식으로 비영업용 승용차 자동차세와 지방교육세, 1월 연납 할인액을 계산합니다.",
};

export default function CarTaxPage() {
  const rates = getCarTaxRates();

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16">
      <h1 className="text-2xl font-extrabold">🚗 자동차세 계산기</h1>
      <ShareButtons />

      <section className="prose prose-zinc mt-6 max-w-none dark:prose-invert">
        {renderBlocks(asBlocks(content))}
      </section>

      <AdUnit />

      <Calculator rates={rates} defaultTaxYear={Number(currentRateYear())} />

      <section className="mt-10 text-sm text-zinc-600 dark:text-zinc-400">
        <p>
          함께 보면 좋은 계산기:{" "}
          <Link href="/living/city-gas-bill" className="font-medium text-sky-600 dark:text-sky-400">
            도시가스요금 계산기
          </Link>{" "}
          ·{" "}
          <Link href="/living" className="font-medium text-sky-600 dark:text-sky-400">
            생활·주거 계산기 모음
          </Link>
        </p>
      </section>
    </div>
  );
}
