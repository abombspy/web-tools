import type { Metadata } from "next";
import Link from "next/link";
import content from "@content/tools/ko/student/suneung-d-day.json";
import { renderBlocks } from "@/lib/content/renderBlocks";
import { asBlocks } from "@/lib/content/types";
import { getSuneungSchedule } from "@/lib/rates";
import Calculator from "./Calculator";
import ShareButtons from "@/components/ShareButtons";
import AdUnit from "@/components/AdUnit";

export const metadata: Metadata = {
  title: "수능 D-day 계산기",
  description:
    "다음 대학수학능력시험까지 남은 날과 하루 공부 시간 기준 총 공부 시간을 계산합니다.",
};

export default function SuneungDdayPage() {
  const { exams } = getSuneungSchedule();

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16">
      <h1 className="text-2xl font-extrabold">⏳ 수능 D-day 계산기</h1>
      <ShareButtons />

      <section className="prose prose-zinc mt-6 max-w-none dark:prose-invert">
        {renderBlocks(asBlocks(content), {
          schedule: (
            <ul>
              {exams.map((e) => (
                <li key={e.academicYear}>
                  {e.academicYear}학년도 수능: {e.examDate}
                  {e.scoreReleaseDate && ` · 성적 통지 ${e.scoreReleaseDate}`}
                </li>
              ))}
            </ul>
          ),
        })}
      </section>

      <AdUnit />

      <Calculator exams={exams} />

      <section className="mt-10 text-sm text-zinc-600 dark:text-zinc-400">
        <p>
          함께 보면 좋은 계산기:{" "}
          <Link href="/student/grade-conversion" className="font-medium text-indigo-600 dark:text-indigo-400">
            내신 등급 계산기
          </Link>{" "}
          ·{" "}
          <Link href="/student" className="font-medium text-indigo-600 dark:text-indigo-400">
            학생·수험생 계산기 모음
          </Link>
        </p>
      </section>
    </div>
  );
}
