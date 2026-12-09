import type { Metadata } from "next";
import Link from "next/link";
import content from "@content/tools/en/fun/password-generator.json";
import { renderBlocks } from "@/lib/content/renderBlocks";
import { asBlocks } from "@/lib/content/types";
import Calculator from "@/app/fun/password-generator/Calculator";
import ShareButtons from "@/components/ShareButtons";
import AdUnit from "@/components/AdUnit";

export const metadata: Metadata = {
  title: "Password Generator",
  description:
    "Create strong random passwords with cryptographic randomness, choose length and character types, and check strength. Nothing leaves your browser.",
};

export default function PasswordGeneratorPageEn() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16">
      <h1 className="text-2xl font-extrabold">🔐 Password Generator</h1>
      <ShareButtons />

      <section className="prose prose-zinc mt-6 max-w-none dark:prose-invert">
        {renderBlocks(asBlocks(content))}
      </section>

      <AdUnit />

      <Calculator locale="en" />

      <section className="mt-10 text-sm text-zinc-600 dark:text-zinc-400">
        <p>
          More tools:{" "}
          <Link href="/en/fun/lotto-number-generator" className="font-medium text-violet-600 dark:text-violet-400">
            Lotto Number Generator
          </Link>{" "}
          ·{" "}
          <Link href="/en/fun/nickname-generator" className="font-medium text-violet-600 dark:text-violet-400">
            Nickname Generator
          </Link>{" "}
          ·{" "}
          <Link href="/en/fun" className="font-medium text-violet-600 dark:text-violet-400">
            Fun & Viral
          </Link>
        </p>
      </section>
    </div>
  );
}
