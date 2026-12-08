import type { Metadata } from "next";
import Link from "next/link";
import content from "@content/tools/ko/real-estate-tax/capital-gains-tax.json";
import { renderBlocks } from "@/lib/content/renderBlocks";
import { asBlocks } from "@/lib/content/types";
import { getCapitalGainsTaxRates } from "@/lib/rates";
import Calculator from "./Calculator";
import ShareButtons from "@/components/ShareButtons";
import AdUnit from "@/components/AdUnit";

export const metadata: Metadata = {
  title: "양도소득세 계산기",
  description:
    "주택 양도소득세를 1세대1주택 비과세, 장기보유특별공제, 단기세율, 다주택 중과까지 반영해 계산합니다.",
};

export default function CapitalGainsTaxPage() {
  const rates = getCapitalGainsTaxRates();
  const [sy, sm, sd] = rates.multiHomeSurcharge.from.split("-").map(Number);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16">
      <h1 className="text-2xl font-extrabold">💸 양도소득세 계산기</h1>
      <ShareButtons />

      <section className="prose prose-zinc mt-6 max-w-none dark:prose-invert">
        {renderBlocks(asBlocks(content), {
          surchargeFrom: `${sy}년 ${sm}월 ${sd}일`,
        })}
      </section>

      <AdUnit />

      <Calculator rates={rates} />

      <section className="mt-10 text-sm text-zinc-600 dark:text-zinc-400">
        <p>
          함께 보면 좋은 계산기:{" "}
          <Link href="/real-estate-tax/comprehensive-real-estate-tax" className="font-medium text-lime-600 dark:text-lime-400">
            종합부동산세 계산기
          </Link>{" "}
          ·{" "}
          <Link href="/living/acquisition-tax" className="font-medium text-lime-600 dark:text-lime-400">
            취득세 계산기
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
