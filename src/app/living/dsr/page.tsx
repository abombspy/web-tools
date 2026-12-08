import type { Metadata } from "next";
import Link from "next/link";
import content from "@content/tools/ko/living/dsr.json";
import { renderBlocks } from "@/lib/content/renderBlocks";
import { asBlocks } from "@/lib/content/types";
import { getDsrRates } from "@/lib/rates";
import Calculator from "./Calculator";
import ShareButtons from "@/components/ShareButtons";
import AdUnit from "@/components/AdUnit";

export const metadata: Metadata = {
  title: "DSR 대출한도 계산기",
  description:
    "연소득과 기존 대출로 스트레스 DSR 기준 주택담보대출 최대 한도를 계산합니다.",
};

export default function DsrPage() {
  const rates = getDsrRates();

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16">
      <h1 className="text-2xl font-extrabold">📊 DSR 대출한도 계산기</h1>
      <ShareButtons />

      <section className="prose prose-zinc mt-6 max-w-none dark:prose-invert">
        {renderBlocks(asBlocks(content), {
          stressCapital: `${(rates.stressRate.capitalArea * 100).toFixed(2)}%p`,
          stressNonCapital: `${(rates.stressRate.nonCapitalArea * 100).toFixed(2)}%p`,
        })}
      </section>

      <AdUnit />

      <Calculator rates={rates} />

      <section className="mt-10 text-sm text-zinc-600 dark:text-zinc-400">
        <p>
          함께 보면 좋은 계산기:{" "}
          <Link href="/living/loan-repayment" className="font-medium text-sky-600 dark:text-sky-400">
            대출 이자·상환 계산기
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
