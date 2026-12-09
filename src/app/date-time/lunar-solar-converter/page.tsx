import type { Metadata } from "next";
import Link from "next/link";
import content from "@content/tools/ko/date-time/lunar-solar-converter.json";
import { renderBlocks } from "@/lib/content/renderBlocks";
import { asBlocks } from "@/lib/content/types";
import Calculator from "./Calculator";
import ShareButtons from "@/components/ShareButtons";
import AdUnit from "@/components/AdUnit";

export const metadata: Metadata = {
  title: "음력 양력 변환기",
  description:
    "한국천문연구원 기준으로 음력과 양력을 서로 변환하고, 음력 생일·제사의 매년 양력 날짜와 간지·띠를 알려줍니다.",
};

export default function LunarSolarConverterPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16">
      <h1 className="text-2xl font-extrabold">🌙 음력 양력 변환기</h1>
      <ShareButtons />

      <section className="prose prose-zinc mt-6 max-w-none dark:prose-invert">
        {renderBlocks(asBlocks(content))}
      </section>

      <AdUnit />

      <Calculator />

      <section className="mt-10 text-sm text-zinc-600 dark:text-zinc-400">
        <p>
          함께 보면 좋은 계산기:{" "}
          <Link href="/date-time/age-zodiac" className="font-medium text-amber-600 dark:text-amber-400">
            만 나이·띠·별자리 계산기
          </Link>{" "}
          ·{" "}
          <Link href="/date-time/d-day" className="font-medium text-amber-600 dark:text-amber-400">
            D-day·기념일 계산기
          </Link>{" "}
          ·{" "}
          <Link href="/date-time" className="font-medium text-amber-600 dark:text-amber-400">
            날짜·시간 계산기 모음
          </Link>
        </p>
      </section>
    </div>
  );
}
