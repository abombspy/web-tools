// 음력 ↔ 양력 변환기. 한국천문연구원(KASI) 기준 역일 데이터를 담은 korean-lunar-calendar
// 라이브러리(MIT, 오프라인 표 내장)를 감싼다. 중국 음력과는 기준 경도(시간대)가 달라 날짜가 하루씩
// 어긋나는 해가 있어 한국 기준 데이터를 써야 한다. 지원 범위: 양력 1000-02-13 ~ 2050-12-31.
import KoreanLunarCalendar from "korean-lunar-calendar";

export type DateParts = { year: number; month: number; day: number };
export type LunarDate = DateParts & { leap: boolean };

export type ConvertResult = {
  solar: DateParts;
  lunar: LunarDate;
  /** 요일(0=일요일) */
  weekday: number;
  /** 간지(예: 병오년 경인월 임술일) */
  gapja: { year: string; month: string; day: string };
  /** 해의 지지 인덱스(0=자/쥐 … 11=해/돼지) — 음력 기준 띠 */
  zodiacIndex: number;
};

function readResult(cal: KoreanLunarCalendar): ConvertResult {
  const solar = cal.getSolarCalendar();
  const lunar = cal.getLunarCalendar();
  const gapja = cal.getKoreanGapja();
  return {
    solar: { year: solar.year, month: solar.month, day: solar.day },
    lunar: { year: lunar.year, month: lunar.month, day: lunar.day, leap: Boolean(lunar.intercalation) },
    weekday: new Date(Date.UTC(solar.year, solar.month - 1, solar.day)).getUTCDay(),
    gapja: { year: gapja.year, month: gapja.month, day: gapja.day },
    zodiacIndex: cal.getGapJaIndex().ganji.year,
  };
}

/** 범위 밖이거나 없는 날짜면 null */
export function solarToLunar(date: DateParts): ConvertResult | null {
  const cal = new KoreanLunarCalendar();
  return cal.setSolarDate(date.year, date.month, date.day) ? readResult(cal) : null;
}

/** 범위 밖, 없는 날짜(예: 29일까지인 달의 30일), 윤달이 없는 달에 윤달 요청이면 null */
export function lunarToSolar(date: LunarDate): ConvertResult | null {
  const cal = new KoreanLunarCalendar();
  return cal.setLunarDate(date.year, date.month, date.day, date.leap) ? readResult(cal) : null;
}

export type LunarAnniversary = { lunarYear: number; solar: DateParts; weekday: number; adjusted: boolean };

/**
 * 음력 생일·제사처럼 매년 같은 음력 월/일을 양력으로 바꿔 fromYear부터 count년치 돌려준다(평달 기준).
 * 그 해 그 달이 29일까지라 30일이 없으면 관례대로 29일(그 달 그믐)로 대신하고 adjusted=true.
 */
export function lunarAnniversaries(month: number, day: number, fromYear: number, count: number): LunarAnniversary[] {
  const out: LunarAnniversary[] = [];
  for (let y = fromYear; y < fromYear + count; y += 1) {
    let r = lunarToSolar({ year: y, month, day, leap: false });
    let adjusted = false;
    if (!r && day === 30) {
      r = lunarToSolar({ year: y, month, day: 29, leap: false });
      adjusted = r !== null;
    }
    if (!r) break;
    out.push({ lunarYear: y, solar: r.solar, weekday: r.weekday, adjusted });
  }
  return out;
}

export const formatDate = (d: DateParts) =>
  `${d.year}-${String(d.month).padStart(2, "0")}-${String(d.day).padStart(2, "0")}`;

/** 그해 그 달 뒤에 윤달이 있는지(예: 2017년 5월 → 윤5월 있음) */
export function hasLeapMonth(year: number, month: number): boolean {
  return lunarToSolar({ year, month, day: 1, leap: true }) !== null;
}

/** 음력 한 달의 일수(29 또는 30). 그런 달이 없거나 범위 밖이면 null */
export function lunarMonthDays(year: number, month: number, leap: boolean): 29 | 30 | null {
  if (lunarToSolar({ year, month, day: 30, leap })) return 30;
  if (lunarToSolar({ year, month, day: 29, leap })) return 29;
  return null;
}
