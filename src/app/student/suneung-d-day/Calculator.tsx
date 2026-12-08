"use client";

import { useState, useSyncExternalStore } from "react";
import ResultShareCard from "@/components/ResultShareCard";
import {
  ACCENT_HEX,
  CalcBox,
  DateField,
  ErrorList,
  FieldGrid,
  Headline,
  Lines,
  NumberField,
  ResultArea,
  Warning,
  num,
} from "@/components/calc/Fields";
import {
  calculateSuneungDday,
  findUpcomingExam,
  formatDday,
  type SuneungExam,
} from "@/lib/calculators/suneung-d-day";
import { isValidDateString } from "@/lib/calculators/tax-utils";

const T = {
  ko: {
    exam: "수능 날짜",
    asOf: "기준일 (기본: 오늘)",
    hours: "하루 공부 시간",
    rest: "일주일에 쉬는 날 수",
    noSchedule: "다음 수능 날짜가 아직 발표되지 않았습니다. 날짜를 직접 입력해 주세요.",
    examInfo: (y: number, d: string, s?: string) =>
      `${y}학년도 수능: ${d}${s ? ` · 성적 통지 ${s}` : ""}`,
    errDate: "수능 날짜와 기준일을 올바르게 입력해 주세요.",
    errHours: "공부 시간은 0~24 사이 숫자로 입력해 주세요.",
    caption: (d: string) => `${d} 수능까지`,
    days: (n: number) => `남은 날 ${n.toLocaleString()}일 (약 ${Math.floor(n / 7)}주)`,
    study: (d: number, h: number) => `공부하는 날 ${d.toLocaleString()}일 · 총 ${h.toLocaleString()}시간`,
    past: "이미 지난 날짜입니다.",
    tool: "수능 D-day 계산기",
  },
  en: {
    exam: "CSAT (Suneung) date",
    asOf: "As of (default: today)",
    hours: "Study hours per day",
    rest: "Rest days per week",
    noSchedule: "The next CSAT date has not been announced yet. Please enter a date.",
    examInfo: (y: number, d: string, s?: string) =>
      `CSAT for the ${y} academic year: ${d}${s ? ` · scores released ${s}` : ""}`,
    errDate: "Please enter valid exam and as-of dates.",
    errHours: "Study hours must be between 0 and 24.",
    caption: (d: string) => `Until the CSAT on ${d}`,
    days: (n: number) => `${n.toLocaleString()} days left (about ${Math.floor(n / 7)} weeks)`,
    study: (d: number, h: number) => `${d.toLocaleString()} study days · ${h.toLocaleString()} hours in total`,
    past: "This date has already passed.",
    tool: "CSAT D-day Calculator",
  },
};

// 정적 빌드 시점이 아니라 방문 시점의 한국 날짜를 쓰기 위해 클라이언트에서만 읽는다
// (서버 렌더 값은 ""라 하이드레이션 불일치가 없다).
const noopSubscribe = () => () => {};
const kstToday = () => new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);

export default function Calculator({ exams, locale = "ko" }: { exams: SuneungExam[]; locale?: "ko" | "en" }) {
  const t = T[locale];
  const today = useSyncExternalStore(noopSubscribe, kstToday, () => "");
  const [examInput, setExamInput] = useState("");
  const [asOfInput, setAsOfInput] = useState("");
  const [hours, setHours] = useState("6");
  const [rest, setRest] = useState("1");

  const asOf = asOfInput || today;
  const upcoming = asOf ? findUpcomingExam(exams, asOf) : null;
  const examDate = examInput || upcoming?.examDate || "";
  const hoursNum = num(hours);

  if (!today) return <CalcBox accent="indigo">{null}</CalcBox>;

  const errors: string[] = [];
  if (!isValidDateString(examDate) || !isValidDateString(asOf)) errors.push(t.errDate);
  if (!Number.isFinite(hoursNum) || hoursNum < 0 || hoursNum > 24) errors.push(t.errHours);
  const r =
    errors.length === 0
      ? calculateSuneungDday({ examDate, asOf, studyHoursPerDay: hoursNum, restDaysPerWeek: num(rest) })
      : null;
  const matched = exams.find((e) => e.examDate === examDate);

  return (
    <CalcBox accent="indigo">
      {!upcoming && !examInput && <Warning>{t.noSchedule}</Warning>}
      {matched && (
        <p className="mb-3 text-sm text-zinc-500">
          {t.examInfo(matched.academicYear, matched.examDate, matched.scoreReleaseDate)}
        </p>
      )}
      <FieldGrid>
        <DateField accent="indigo" label={t.exam} value={examDate} onChange={setExamInput} />
        <DateField accent="indigo" label={t.asOf} value={asOf} onChange={setAsOfInput} />
        <NumberField accent="indigo" label={t.hours} value={hours} onChange={setHours} step="any" />
        <NumberField accent="indigo" label={t.rest} value={rest} onChange={setRest} />
      </FieldGrid>
      <ErrorList errors={errors} />
      {r && (
        <ResultArea accent="indigo">
          <Headline caption={t.caption(examDate)} value={formatDday(r.daysLeft)} />
          {r.daysLeft < 0 ? (
            <Warning>{t.past}</Warning>
          ) : (
            <Lines>
              <li>{t.days(r.daysLeft)}</li>
              <li>{t.study(r.studyDays, r.totalStudyHours)}</li>
            </Lines>
          )}
          <div className="flex justify-center pt-2">
            <ResultShareCard
              toolName={t.tool}
              headline={formatDday(r.daysLeft)}
              lines={[t.study(r.studyDays, r.totalStudyHours)]}
              accentColor={ACCENT_HEX.indigo}
            />
          </div>
        </ResultArea>
      )}
    </CalcBox>
  );
}
