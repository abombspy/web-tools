import type { Metadata } from "next";
import Link from "next/link";
import content from "@content/tools/ko/fun/password-generator.json";
import { renderBlocks } from "@/lib/content/renderBlocks";
import { asBlocks } from "@/lib/content/types";
import Calculator from "./Calculator";
import ShareButtons from "@/components/ShareButtons";
import AdUnit from "@/components/AdUnit";

export const metadata: Metadata = {
  title: "비밀번호 생성기",
  description:
    "길이·문자 종류를 골라 암호학적 난수로 안전한 무작위 비밀번호를 만들고 강도를 확인합니다. 브라우저 밖으로 전송되지 않습니다.",
};

export default function PasswordGeneratorPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16">
      <h1 className="text-2xl font-extrabold">🔐 비밀번호 생성기</h1>
      <ShareButtons />

      <section className="prose prose-zinc mt-6 max-w-none dark:prose-invert">
        {renderBlocks(asBlocks(content))}
      </section>

      <AdUnit />

      <Calculator />

      <section className="mt-10 text-sm text-zinc-600 dark:text-zinc-400">
        <p>
          함께 보면 좋은 계산기:{" "}
          <Link href="/fun/lotto-number-generator" className="font-medium text-violet-600 dark:text-violet-400">
            로또 번호 생성기
          </Link>{" "}
          ·{" "}
          <Link href="/fun/nickname-generator" className="font-medium text-violet-600 dark:text-violet-400">
            닉네임 생성기
          </Link>{" "}
          ·{" "}
          <Link href="/fun" className="font-medium text-violet-600 dark:text-violet-400">
            재미·바이럴 도구 모음
          </Link>
        </p>
      </section>
    </div>
  );
}
