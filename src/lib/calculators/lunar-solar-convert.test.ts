import { describe, expect, it } from "vitest";
import { getHolidays } from "@/lib/rates";
import {
  formatDate,
  hasLeapMonth,
  lunarAnniversaries,
  lunarMonthDays,
  lunarToSolar,
  solarToLunar,
} from "./lunar-solar-convert";

// 공휴일 설정(config/holidays, 인사혁신처 발표)의 음력 기반 공휴일로 교차검증한다:
// 설날 = 음력 1/1, 부처님오신날 = 음력 4/8, 추석 = 음력 8/15.
const LUNAR_HOLIDAYS: Record<string, [number, number]> = { 설날: [1, 1], 부처님오신날: [4, 8], 추석: [8, 15] };

describe("lunar-solar-convert", () => {
  for (const year of ["2026", "2027"]) {
    it(`${year}년 음력 공휴일과 일치`, () => {
      const holidays = getHolidays(year).holidays.filter((h) => h.name in LUNAR_HOLIDAYS);
      expect(holidays).toHaveLength(3);
      for (const h of holidays) {
        const [month, day] = LUNAR_HOLIDAYS[h.name];
        const r = lunarToSolar({ year: Number(year), month, day, leap: false });
        expect(r && formatDate(r.solar)).toBe(h.date);
        const [y, m, d] = h.date.split("-").map(Number);
        expect(solarToLunar({ year: y, month: m, day: d })?.lunar).toEqual({ year: Number(year), month, day, leap: false });
      }
    });
  }

  it("윤달: 2017-06-24는 음력 윤5월 1일", () => {
    const r = solarToLunar({ year: 2017, month: 6, day: 24 });
    expect(r?.lunar).toEqual({ year: 2017, month: 5, day: 1, leap: true });
    expect(lunarToSolar({ year: 2017, month: 5, day: 1, leap: true })?.solar).toEqual({ year: 2017, month: 6, day: 24 });
    // 윤달이 없는 달에 윤달을 요청하면 null
    expect(lunarToSolar({ year: 2017, month: 4, day: 1, leap: true })).toBeNull();
  });

  it("간지·띠", () => {
    const r = solarToLunar({ year: 2026, month: 12, day: 9 });
    expect(r?.gapja.year).toBe("병오년");
    expect(r?.zodiacIndex).toBe(6); // 오 = 말
    // 설날 전(2026-02-16)은 아직 을사년(뱀)
    expect(solarToLunar({ year: 2026, month: 2, day: 16 })?.zodiacIndex).toBe(5);
    expect(solarToLunar({ year: 2026, month: 12, day: 9 })?.weekday).toBe(3); // 수요일
  });

  it("범위 밖·없는 날짜는 null", () => {
    expect(solarToLunar({ year: 2051, month: 1, day: 1 })).toBeNull();
    expect(solarToLunar({ year: 2026, month: 2, day: 30 })).toBeNull();
  });

  it("매년 음력 생일의 양력 날짜", () => {
    const list = lunarAnniversaries(8, 15, 2026, 2);
    expect(list.map((a) => formatDate(a.solar))).toEqual(["2026-09-25", "2027-09-15"]);
  });

  it("30일이 없는 해는 29일로 대신", () => {
    const list = lunarAnniversaries(1, 30, 2020, 10);
    expect(list).toHaveLength(10);
    const adjusted = list.filter((a) => a.adjusted);
    expect(adjusted.length).toBeGreaterThan(0);
    for (const a of adjusted) expect(lunarToSolar({ year: a.lunarYear, month: 1, day: 30, leap: false })).toBeNull();
  });

  it("윤달 존재·달의 일수 자동 판별", () => {
    expect(hasLeapMonth(2017, 5)).toBe(true);
    expect(hasLeapMonth(2017, 4)).toBe(false);
    expect(hasLeapMonth(2026, 5)).toBe(false);
    expect(lunarMonthDays(1985, 1, false)).toBe(29); // 1985년 1월 30일은 없음
    expect(lunarMonthDays(1985, 8, false)).toBeGreaterThanOrEqual(29);
    expect(lunarMonthDays(2017, 4, true)).toBeNull();
  });
});
