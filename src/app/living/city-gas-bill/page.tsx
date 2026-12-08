import type { Metadata } from "next";
import Link from "next/link";
import content from "@content/tools/ko/living/city-gas-bill.json";
import { renderBlocks } from "@/lib/content/renderBlocks";
import { asBlocks } from "@/lib/content/types";
import { getCityGasBillRates } from "@/lib/rates";
import Calculator from "./Calculator";
import ShareButtons from "@/components/ShareButtons";
import AdUnit from "@/components/AdUnit";

export const metadata: Metadata = {
  title: "도시가스요금 계산기",
  description:
    "사용량(㎥)이나 사용열량(MJ)으로 주택용 도시가스 요금을 기본요금·부가세까지 계산합니다.",
};

export default function CityGasBillPage() {
  const rates = getCityGasBillRates();

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16">
      <h1 className="text-2xl font-extrabold">🔥 도시가스요금 계산기</h1>
      <ShareButtons />

      <section className="prose prose-zinc mt-6 max-w-none dark:prose-invert">
        {renderBlocks(asBlocks(content), {
          unitPrice: `${rates.unitPricePerMJ}원/MJ`,
          basicFee: `${rates.basicFee.toLocaleString()}원`,
        })}
      </section>

      <AdUnit />

      <Calculator rates={rates} />

      <section className="mt-10 text-sm text-zinc-600 dark:text-zinc-400">
        <p>
          함께 보면 좋은 계산기:{" "}
          <Link href="/living/electricity-bill" className="font-medium text-sky-600 dark:text-sky-400">
            전기요금 계산기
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
