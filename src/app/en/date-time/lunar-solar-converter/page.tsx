import type { Metadata } from "next";
import Link from "next/link";
import content from "@content/tools/en/date-time/lunar-solar-converter.json";
import { renderBlocks } from "@/lib/content/renderBlocks";
import { asBlocks } from "@/lib/content/types";
import Calculator from "@/app/date-time/lunar-solar-converter/Calculator";
import ShareButtons from "@/components/ShareButtons";
import AdUnit from "@/components/AdUnit";

export const metadata: Metadata = {
  title: "Korean Lunar–Solar Calendar Converter",
  description:
    "Convert between the Korean lunar calendar and solar dates (KASI standard), find lunar birthdays each year, and see the ganji and zodiac animal.",
};

export default function LunarSolarConverterPageEn() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16">
      <h1 className="text-2xl font-extrabold">🌙 Korean Lunar–Solar Calendar Converter</h1>
      <ShareButtons />

      <section className="prose prose-zinc mt-6 max-w-none dark:prose-invert">
        {renderBlocks(asBlocks(content))}
      </section>

      <AdUnit />

      <Calculator locale="en" />

      <section className="mt-10 text-sm text-zinc-600 dark:text-zinc-400">
        <p>
          More tools:{" "}
          <Link href="/en/date-time/age-zodiac" className="font-medium text-amber-600 dark:text-amber-400">
            Korean Age & Zodiac Calculator
          </Link>{" "}
          ·{" "}
          <Link href="/en/date-time/d-day" className="font-medium text-amber-600 dark:text-amber-400">
            D-Day Countdown Calculator
          </Link>{" "}
          ·{" "}
          <Link href="/en/date-time" className="font-medium text-amber-600 dark:text-amber-400">
            Date & Time
          </Link>
        </p>
      </section>
    </div>
  );
}
