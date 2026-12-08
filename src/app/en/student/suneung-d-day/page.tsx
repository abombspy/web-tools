import type { Metadata } from "next";
import Link from "next/link";
import content from "@content/tools/en/student/suneung-d-day.json";
import { renderBlocks } from "@/lib/content/renderBlocks";
import { asBlocks } from "@/lib/content/types";
import { getSuneungSchedule } from "@/lib/rates";
import Calculator from "@/app/student/suneung-d-day/Calculator";
import ShareButtons from "@/components/ShareButtons";
import AdUnit from "@/components/AdUnit";

export const metadata: Metadata = {
  title: "CSAT (Suneung) D-day Calculator",
  description:
    "Count the days until Korea's next College Scholastic Ability Test and your total study hours.",
};

export default function SuneungDdayPageEn() {
  const { exams } = getSuneungSchedule();

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16">
      <h1 className="text-2xl font-extrabold">⏳ CSAT (Suneung) D-day Calculator</h1>
      <ShareButtons />

      <section className="prose prose-zinc mt-6 max-w-none dark:prose-invert">
        {renderBlocks(asBlocks(content), {
          schedule: (
            <ul>
              {exams.map((e) => (
                <li key={e.academicYear}>
                  CSAT for the {e.academicYear} academic year: {e.examDate}
                  {e.scoreReleaseDate && ` · scores released ${e.scoreReleaseDate}`}
                </li>
              ))}
            </ul>
          ),
        })}
      </section>

      <AdUnit />

      <Calculator exams={exams} locale="en" />

      <section className="mt-10 text-sm text-zinc-600 dark:text-zinc-400">
        <p>
          More tools:{" "}
          <Link href="/en/student/grade-conversion" className="font-medium text-indigo-600 dark:text-indigo-400">
            Grade Conversion
          </Link>{" "}
          ·{" "}
          <Link href="/en/student" className="font-medium text-indigo-600 dark:text-indigo-400">
            Student
          </Link>
        </p>
      </section>
    </div>
  );
}
