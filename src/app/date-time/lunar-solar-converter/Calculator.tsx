"use client";

import { useState } from "react";
import ResultShareCard from "@/components/ResultShareCard";
import {
  ACCENT_HEX,
  CalcBox,
  DateField,
  ErrorList,
  FieldGrid,
  Headline,
  Lines,
  ResultArea,
  SelectField,
} from "@/components/calc/Fields";
import { useKstToday } from "@/components/calc/useKstToday";
import {
  formatDate,
  hasLeapMonth,
  lunarAnniversaries,
  lunarMonthDays,
  lunarToSolar,
  solarToLunar,
  type ConvertResult,
  type LunarDate,
} from "@/lib/calculators/lunar-solar-convert";
import { isValidDateString } from "@/lib/calculators/tax-utils";

type Mode = "solarToLunar" | "lunarToSolar";

const LUNAR_INPUT =
  "w-full min-w-0 rounded-xl border-2 border-zinc-200 px-3 py-2 focus:border-amber-400 focus:outline-none dark:border-white/20 dark:bg-transparent";

const T = {
  ko: {
    mode: "변환 방향",
    modes: { solarToLunar: "양력 → 음력", lunarToSolar: "음력 → 양력" } satisfies Record<Mode, string>,
    solarDate: "양력 날짜 (기본: 오늘)",
    lunarDate: "음력 날짜 (기본: 오늘)",
    yearSuffix: "년",
    monthSuffix: "월",
    daySuffix: "일",
    normalMonth: "평달",
    leapMonth: (m: number) => `윤${m}월`,
    leapHint: (m: number) => `이 해에는 ${m}월 다음에 윤${m}월이 있어요. 어느 달인지 골라 주세요.`,
    errSolar: "1000-02-13 ~ 2050-12-31 사이의 양력 날짜를 입력해 주세요.",
    errLunar: "변환할 수 없는 음력 날짜입니다. 지원 범위는 1000~2050년(양력 2050년 말까지)입니다.",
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
    lunarDate: "Lunar date (default: today)",
    yearSuffix: "",
    monthSuffix: "",
    daySuffix: "",
    normalMonth: "Regular month",
    leapMonth: (m: number) => `Leap month ${m}`,
    leapHint: (m: number) => `This year has a leap month after month ${m}. Choose which one.`,
    errSolar: "Please enter a date between 1000-02-13 and 2050-12-31.",
    errLunar: "This lunar date cannot be converted. Supported years: 1000–2050 (solar dates up to the end of 2050).",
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
  // 음력 입력은 사용자가 건드리기 전까지 "오늘의 음력 날짜"를 기본값으로 쓴다.
  const [lunarInput, setLunarInput] = useState<{ year: string; month: string; day: string; leap: boolean } | null>(null);

  const solarDate = solarInput ?? today;
  if (!today) return <CalcBox accent="amber">{null}</CalcBox>;

  const [ty, tm, td] = today.split("-").map(Number);
  const todayLunar = solarToLunar({ year: ty, month: tm, day: td })?.lunar;
  const lunar = lunarInput ?? {
    year: String(todayLunar?.year ?? ty),
    month: String(todayLunar?.month ?? 1),
    day: String(todayLunar?.day ?? 1),
    leap: todayLunar?.leap ?? false,
  };
  const ly = Number(lunar.year);
  const lm = Number(lunar.month);
  // 윤달 선택지는 그해 그 달에 윤달이 실제로 있을 때만 보여주고, 일수(29/30)도 자동으로 맞춘다.
  const leapAvailable = Number.isInteger(ly) && hasLeapMonth(ly, lm);
  const leap = leapAvailable && lunar.leap;
  const monthDays = Number.isInteger(ly) ? (lunarMonthDays(ly, lm, leap) ?? 30) : 30;
  const lunarDay = String(Math.min(Number(lunar.day), monthDays));
  const setLunar = (patch: Partial<typeof lunar>) => setLunarInput({ ...lunar, ...patch });

  let result: ConvertResult | null = null;
  const errors: string[] = [];
  if (mode === "solarToLunar") {
    const [y, m, d] = solarDate.split("-").map(Number);
    result = isValidDateString(solarDate) ? solarToLunar({ year: y, month: m, day: d }) : null;
    if (!result) errors.push(t.errSolar);
  } else {
    result = lunarToSolar({ year: ly, month: lm, day: Number(lunarDay), leap });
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
          <div className="flex flex-col gap-1 text-sm sm:col-span-2">
            {t.lunarDate}
            <div className="grid grid-cols-3 gap-2">
              <label className="flex items-center gap-1">
                <input
                  type="number"
                  inputMode="numeric"
                  aria-label="year"
                  className={LUNAR_INPUT}
                  value={lunar.year}
                  onChange={(e) => setLunar({ year: e.target.value })}
                />
                {t.yearSuffix}
              </label>
              <label className="flex items-center gap-1">
                <select
                  aria-label="month"
                  className={LUNAR_INPUT}
                  value={leap ? `L${lm}` : String(lm)}
                  onChange={(e) => {
                    const v = e.target.value;
                    setLunar(v.startsWith("L") ? { month: v.slice(1), leap: true } : { month: v, leap: false });
                  }}
                >
                  {Array.from({ length: 12 }, (_, i) => i + 1).flatMap((m) => {
                    const opts = [
                      <option key={m} value={String(m)}>
                        {m}
                      </option>,
                    ];
                    if (Number.isInteger(ly) && hasLeapMonth(ly, m)) {
                      opts.push(
                        <option key={`L${m}`} value={`L${m}`}>
                          {t.leapMonth(m)}
                        </option>,
                      );
                    }
                    return opts;
                  })}
                </select>
                {t.monthSuffix}
              </label>
              <label className="flex items-center gap-1">
                <select
                  aria-label="day"
                  className={LUNAR_INPUT}
                  value={lunarDay}
                  onChange={(e) => setLunar({ day: e.target.value })}
                >
                  {Array.from({ length: monthDays }, (_, i) => (
                    <option key={i + 1} value={String(i + 1)}>
                      {i + 1}
                    </option>
                  ))}
                </select>
                {t.daySuffix}
              </label>
            </div>
            {leapAvailable && <span className="text-xs text-zinc-500">{t.leapHint(lm)}</span>}
          </div>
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
