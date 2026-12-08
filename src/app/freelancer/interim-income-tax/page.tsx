import type { Metadata } from "next";
import Link from "next/link";
import content from "@content/tools/ko/freelancer/interim-income-tax.json";
import { renderBlocks } from "@/lib/content/renderBlocks";
import { asBlocks } from "@/lib/content/types";
import { getInterimIncomeTaxRates } from "@/lib/rates";
import Calculator from "./Calculator";
import ShareButtons from "@/components/ShareButtons";
import AdUnit from "@/components/AdUnit";

export const metadata: Metadata = {
  title: "종합소득세 중간예납 계산기",
  description:
    "직전 연도 종합소득세 결정세액으로 11월 중간예납 고지액, 소액 부징수, 분납 가능액을 계산합니다.",
};

export default function InterimIncomeTaxPage() {
  const rates = getInterimIncomeTaxRates();

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16">
      <h1 className="text-2xl font-extrabold">🗓️ 종합소득세 중간예납 계산기</h1>
      <ShareButtons />

      <section className="prose prose-zinc mt-6 max-w-none dark:prose-invert">
        {renderBlocks(asBlocks(content))}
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
