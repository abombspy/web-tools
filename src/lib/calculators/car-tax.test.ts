import { describe, expect, it } from "vitest";
import { getCarTaxRates } from "@/lib/rates";
import { calculateCarTax } from "./car-tax";

const rates = getCarTaxRates("2026");

describe("calculateCarTax", () => {
  it("2,000cc 8년차: 30% 경감", () => {
    const r = calculateCarTax(
      { fuel: "combustion", displacementCc: 2000, registrationYear: 2020, registrationMonth: 3, taxYear: 2027 },
      rates,
    );
    expect(r.baseAnnualTax).toBe(400_000);
    expect(r.firstHalf).toMatchObject({ age: 8, reductionRate: 0.3, carTax: 140_000, educationTax: 42_000 });
    expect(r.annualTotal).toBe(364_000);
    // 연납: 280,000 × 5% × 334/365 = 12,810원 공제 → 267,190 + 지방교육세 80,150
    expect(r.januaryPayment).toBe(347_340);
    expect(r.januaryDiscount).toBe(16_660);
  });

  it("7월 이후 등록 차는 1기분 차령이 1년 적다", () => {
    const r = calculateCarTax(
      { fuel: "combustion", displacementCc: 2000, registrationYear: 2020, registrationMonth: 8, taxYear: 2027 },
      rates,
    );
    expect(r.firstHalf).toMatchObject({ age: 7, carTax: 150_000 });
    expect(r.secondHalf).toMatchObject({ age: 8, carTax: 140_000 });
  });

  it("cc 구간은 누진이 아니라 전체 배기량에 단가 적용", () => {
    const small = calculateCarTax(
      { fuel: "combustion", displacementCc: 998, registrationYear: 2025, registrationMonth: 1, taxYear: 2026 },
      rates,
    );
    expect(small.baseAnnualTax).toBe(79_840);
    const mid = calculateCarTax(
      { fuel: "combustion", displacementCc: 1598, registrationYear: 2025, registrationMonth: 1, taxYear: 2026 },
      rates,
    );
    expect(mid.baseAnnualTax).toBe(223_720);
  });

  it("전기차는 10만원 + 지방교육세 30% = 13만원", () => {
    const r = calculateCarTax(
      { fuel: "electric", displacementCc: 0, registrationYear: 2026, registrationMonth: 1, taxYear: 2027 },
      rates,
    );
    expect(r.annualTotal).toBe(130_000);
  });

  it("경감은 최대 50%", () => {
    const r = calculateCarTax(
      { fuel: "combustion", displacementCc: 2000, registrationYear: 2005, registrationMonth: 1, taxYear: 2027 },
      rates,
    );
    expect(r.secondHalf.reductionRate).toBe(0.5);
    expect(r.secondHalf.carTax).toBe(100_000);
  });
});
