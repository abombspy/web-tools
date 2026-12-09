"use client";

import { useState } from "react";
import ResultShareCard from "@/components/ResultShareCard";
import {
  ACCENT_HEX,
  CalcBox,
  CheckboxField,
  DateField,
  ErrorList,
  FieldGrid,
  Headline,
  Lines,
  NumberField,
  ResultArea,
  SelectField,
} from "@/components/calc/Fields";
import { useKstToday } from "@/components/calc/useKstToday";
import {
  formatDate,
  lunarAnniversaries,
  lunarToSolar,
  solarToLunar,
  type ConvertResult,
  type LunarDate,
} from "@/lib/calculators/lunar-solar-convert";
import { isValidDateString } from "@/lib/calculators/tax-utils";

type Mode = "solarToLunar" | "lunarToSolar";

const T = {
  ko: {
    mode: "변환 방향",
    modes: { solarToLunar: "양력 → 음력", lunarToSolar: "음력 → 양력" } satisfies Record<Mode, string>,
    solarDate: "양력 날짜 (기본: 오늘)",
    lunarYear: "음력 연도",
    lunarMonth: "음력 월",
    lunarDay: "음력 일",
    leap: "윤달입니다",
    errSolar: "1000-02-13 ~ 2050-12-31 사이의 양력 날짜를 입력해 주세요.",
    errLunar: "없는 음력 날짜입니다. 연·월·일과 윤달 여부를 확인해 주세요(지원 범위: 1000~2050년, 그 달이 29일까지면 30일은 없음).",
    lunarCaption: "음력",
    solarCaption: "양력",
    lunarText: (d: LunarDate) => `${d.year}년 ${d.leap ? "윤" : ""}${d.month}월 ${d.day}일`,
    solarText: (r: ConvertResult) => `${r.solar.year}년 ${r.solar.month}월 ${r.solar.day}일 (${"일월화수목금토"[r.weekday]})`,
    gapja: (r: ConvertResult) => `간지: ${r.gapja.year} ${r.gapja.month} ${r.gapja.day}`,
    zodiac: (i: number) =>
      `음력 기준 띠: ${["쥐", "소", "호랑이", "토끼", "용", "뱀", "말", "양", "원숭이", "닭", "개", "돼지"][i]}띠`,
    yearly: "매년 양력 날짜 (음력 생일·제사 등)",
    yearlyRow: (y: number, d: string, w: number, adj: boolean) =>
      `${y}년: ${d} (${"일월화수목금토"[w]})${adj ? " — 이 해는 30일이 없어 29일 기준" : ""}`,
    tool: "음력 양력 변환기",
  },
  en: {
    mode: "Direction",
    modes: { solarToLunar: "Solar → Lunar", lunarToSolar: "Lunar → Solar" } satisfies Record<Mode, string>,
    solarDate: "Solar (Gregorian) date (default: today)",
    lunarYear: "Lunar year",
    lunarMonth: "Lunar month",
    lunarDay: "Lunar day",
    leap: "Leap (intercalary) month",
    errSolar: "Please enter a date between 1000-02-13 and 2050-12-31.",
    errLunar: "This lunar date does not exist. Check the year, month, day and leap month (supported: years 1000–2050; a 29-day month has no 30th).",
    lunarCaption: "Lunar date",
    solarCaption: "Solar date",
    lunarText: (d: LunarDate) => `${d.year}-${d.leap ? "leap " : ""}${d.month}-${d.day}`,
    solarText: (r: ConvertResult) =>
      new Date(Date.UTC(r.solar.year, r.solar.month - 1, r.solar.day)).toLocaleDateString("en-US", {
        weekday: "short",
        year: "numeric",
        month: "long",
        day: "numeric",
        timeZone: "UTC",
      }),
    gapja: (r: ConvertResult) => `Sexagenary (ganji): ${r.gapja.year} ${r.gapja.month} ${r.gapja.day}`,
    zodiac: (i: number) =>
      `Zodiac animal (lunar year): ${["Rat", "Ox", "Tiger", "Rabbit", "Dragon", "Snake", "Horse", "Goat", "Monkey", "Rooster", "Dog", "Pig"][i]}`,
    yearly: "Solar date every year (lunar birthdays, memorial rites)",
    yearlyRow: (y: number, d: string, w: number, adj: boolean) =>
      `${y}: ${d} (${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][w]})${adj ? " — no 30th this year, using the 29th" : ""}`,
    tool: "Lunar–Solar Converter",
  },
};

export default function Calculator({ locale = "ko" }: { locale?: "ko" | "en" }) {
  const t = T[locale];
  const today = useKstToday();
  const [mode, setMode] = useState<Mode>("solarToLunar");
  const [solarInput, setSolarInput] = useState<string | null>(null);
  const [lunarYear, setLunarYear] = useState("1990");
  const [lunarMonth, setLunarMonth] = useState("8");
  const [lunarDay, setLunarDay] = useState("15");
  const [leap, setLeap] = useState(false);

  const solarDate = solarInput ?? today;
  if (!today) return <CalcBox accent="amber">{null}</CalcBox>;

  let result: ConvertResult | null = null;
  const errors: string[] = [];
  if (mode === "solarToLunar") {
    const [y, m, d] = solarDate.split("-").map(Number);
    result = isValidDateString(solarDate) ? solarToLunar({ year: y, month: m, day: d }) : null;
    if (!result) errors.push(t.errSolar);
  } else {
    result = lunarToSolar({ year: Number(lunarYear), month: Number(lunarMonth), day: Number(lunarDay), leap });
    if (!result) errors.push(t.errLunar);
  }
  const thisYear = Number(today.slice(0, 4));
  const yearly =
    result && mode === "lunarToSolar" && !leap ? lunarAnniversaries(result.lunar.month, result.lunar.day, thisYear, 5) : [];

  const headline = result ? (mode === "solarToLunar" ? t.lunarText(result.lunar) : t.solarText(result)) : "";

  return (
    <CalcBox accent="amber">
      <FieldGrid>
        <SelectField
          accent="amber"
          label={t.mode}
          value={mode}
          onChange={setMode}
          options={(Object.keys(t.modes) as Mode[]).map((k) => ({ value: k, label: t.modes[k] }))}
          wide
        />
        {mode === "solarToLunar" ? (
          <DateField accent="amber" label={t.solarDate} value={solarDate} onChange={setSolarInput} />
        ) : (
          <>
            <NumberField accent="amber" label={t.lunarYear} value={lunarYear} onChange={setLunarYear} />
            <SelectField
              accent="amber"
              label={t.lunarMonth}
              value={lunarMonth}
              onChange={setLunarMonth}
              options={Array.from({ length: 12 }, (_, i) => ({ value: String(i + 1), label: String(i + 1) }))}
            />
            <SelectField
              accent="amber"
              label={t.lunarDay}
              value={lunarDay}
              onChange={setLunarDay}
              options={Array.from({ length: 30 }, (_, i) => ({ value: String(i + 1), label: String(i + 1) }))}
            />
            <CheckboxField label={t.leap} checked={leap} onChange={setLeap} />
          </>
        )}
      </FieldGrid>
      <ErrorList errors={errors} />
      {result && (
        <ResultArea accent="amber">
          <Headline caption={mode === "solarToLunar" ? t.lunarCaption : t.solarCaption} value={headline} />
          <Lines>
            {mode === "solarToLunar" ? <li>{t.solarText(result)}</li> : <li>{t.lunarText(result.lunar)}</li>}
            <li>{t.gapja(result)}</li>
            <li>{t.zodiac(result.zodiacIndex)}</li>
          </Lines>
          {yearly.length > 0 && (
            <div>
              <p className="text-sm font-bold text-zinc-700 dark:text-zinc-300">{t.yearly}</p>
              <Lines>
                {yearly.map((a) => (
                  <li key={a.lunarYear}>{t.yearlyRow(a.lunarYear, formatDate(a.solar), a.weekday, a.adjusted)}</li>
                ))}
              </Lines>
            </div>
          )}
          <div className="flex justify-center pt-2">
            <ResultShareCard toolName={t.tool} headline={headline} accentColor={ACCENT_HEX.amber} />
          </div>
        </ResultArea>
      )}
    </CalcBox>
  );
}
