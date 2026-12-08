// 수능 D-day 계산기. 시험일은 config/schedules/suneung.json(교육부 발표)에서 읽는다.
import { daysBetween } from "./date-utils";

export type SuneungExam = {
  /** 학년도(예: 2028학년도 수능은 2027년 11월에 치른다) */
  academicYear: number;
  examDate: string;
  scoreReleaseDate?: string;
};

/** asOf(YYYY-MM-DD) 당일이거나 그 이후인 가장 가까운 수능. 없으면 null(다음 일정 미발표). */
export function findUpcomingExam(exams: SuneungExam[], asOf: string): SuneungExam | null {
  return (
    [...exams]
      .filter((e) => e.examDate >= asOf)
      .sort((a, b) => a.examDate.localeCompare(b.examDate))[0] ?? null
  );
}

export type SuneungDdayInput = {
  examDate: string;
  asOf: string;
  /** 하루 공부 시간 */
  studyHoursPerDay: number;
  /** 일주일 중 쉬는 날 수(0~6) */
  restDaysPerWeek: number;
};

export type SuneungDdayResult = {
  /** 시험일까지 남은 날(시험 당일 0, 지나면 음수) */
  daysLeft: number;
  weeksLeft: number;
  /** 오늘부터 시험 전날까지 중 공부하는 날 수(쉬는 날 제외, 주 단위 비율로 근사) */
  studyDays: number;
  totalStudyHours: number;
};

export function calculateSuneungDday(input: SuneungDdayInput): SuneungDdayResult {
  const daysLeft = daysBetween(new Date(input.asOf), new Date(input.examDate));
  const remaining = Math.max(0, daysLeft);
  const rest = Math.min(6, Math.max(0, Math.floor(input.restDaysPerWeek)));
  const studyDays = Math.floor((remaining * (7 - rest)) / 7);
  return {
    daysLeft,
    weeksLeft: Math.floor(remaining / 7),
    studyDays,
    totalStudyHours: Math.round(studyDays * Math.max(0, input.studyHoursPerDay) * 10) / 10,
  };
}

export function formatDday(daysLeft: number): string {
  if (daysLeft === 0) return "D-Day";
  return daysLeft > 0 ? `D-${daysLeft}` : `D+${-daysLeft}`;
}
