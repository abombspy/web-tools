import { describe, expect, it } from "vitest";
import {
  currentRateYear,
  getAllHolidays,
  getHolidays,
  getMinimumWage,
  getSocialInsurance,
  getVat,
  resolveRateYear,
} from "./rates";

describe("currentRateYear", () => {
  it("KST 기준으로 연도를 정한다(UTC 12/31 15:00 = KST 1/1 00:00)", () => {
    expect(currentRateYear(new Date("2026-12-31T14:59:59Z"))).toBe("2026");
    expect(currentRateYear(new Date("2026-12-31T15:00:00Z"))).toBe("2027");
  });

  it("RATE_YEAR 환경변수가 있으면 그 연도를 쓴다", () => {
    const prev = process.env.RATE_YEAR;
    process.env.RATE_YEAR = "2027";
    try {
      expect(currentRateYear(new Date("2026-06-01T00:00:00Z"))).toBe("2027");
    } finally {
      if (prev === undefined) delete process.env.RATE_YEAR;
      else process.env.RATE_YEAR = prev;
    }
  });
});

describe("resolveRateYear", () => {
  const table = { "2026": "a", "2027": "b" };

  it("해당 연도가 있으면 그 연도를 쓴다", () => {
    expect(resolveRateYear(table, "2027", "t")).toEqual({ year: "2027", data: "b" });
  });

  it("해당 연도가 없으면 직전 최신 연도로 대체한다", () => {
    expect(resolveRateYear(table, "2029", "t")).toEqual({ year: "2027", data: "b" });
  });

  it("이전 연도 데이터가 전혀 없으면 오류", () => {
    expect(() => resolveRateYear(table, "2025", "t")).toThrow();
  });
});

describe("연도별 요율", () => {
  it("2026·2027 최저임금", () => {
    expect(getMinimumWage("2026").hourly).toBe(10320);
    expect(getMinimumWage("2027").hourly).toBe(10700);
  });

  it("2027 국민연금 근로자 부담 5%", () => {
    expect(getSocialInsurance("2027").nationalPension.employeeRate).toBe(0.05);
  });

  it("2027 세금 요율은 별도 키가 없어 2026 값을 이어서 쓴다", () => {
    expect(getVat("2027")).toBe(getVat("2026"));
  });
});

describe("공휴일", () => {
  it("2026·2027 모두 노동절(5/1)을 포함한다", () => {
    expect(getHolidays("2026").holidays.some((h) => h.date === "2026-05-01")).toBe(true);
    expect(getHolidays("2027").holidays.some((h) => h.date === "2027-05-01")).toBe(true);
  });

  it("공휴일은 직전 연도로 대체하지 않는다", () => {
    expect(() => getHolidays("2028")).toThrow();
  });

  it("getAllHolidays는 보유한 연도를 모두 합친다", () => {
    const all = getAllHolidays();
    expect(all.years).toEqual([2026, 2027]);
    expect(all.holidays.length).toBe(
      getHolidays("2026").holidays.length + getHolidays("2027").holidays.length,
    );
  });
});
