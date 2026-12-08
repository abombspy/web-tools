import { describe, expect, it } from "vitest";
import { getComprehensiveRealEstateTaxRates } from "@/lib/rates";
import { calculateComprehensiveRealEstateTax } from "./comprehensive-real-estate-tax";

const rates = getComprehensiveRealEstateTaxRates("2026");

describe("calculateComprehensiveRealEstateTax", () => {
  it("1세대1주택 공시 20억, 66세, 12년 보유", () => {
    const r = calculateComprehensiveRealEstateTax(
      { totalPublishedPrice: 2_000_000_000, ownership: "one", age: 66, holdingYears: 12 },
      rates,
    );
    expect(r.taxBase).toBe(480_000_000);
    expect(r.grossTax).toBe(2_760_000);
    expect(r.propertyTaxEstimate).toBe(2_970_000);
    expect(r.propertyTaxCredit).toBe(864_000);
    expect(r.computedTax).toBe(1_896_000);
    expect(r.oneHouseCreditRate).toBe(0.7);
    expect(r.comprehensiveTax).toBe(568_800);
    expect(r.ruralSpecialTax).toBe(113_760);
    expect(r.total).toBe(682_560);
  });

  it("1주택 공시 12억 이하는 과세 없음", () => {
    const r = calculateComprehensiveRealEstateTax(
      { totalPublishedPrice: 1_200_000_000, ownership: "one", age: 40, holdingYears: 1 },
      rates,
    );
    expect(r.total).toBe(0);
  });

  it("2주택 공시 합계 15억", () => {
    const r = calculateComprehensiveRealEstateTax(
      { totalPublishedPrice: 1_500_000_000, ownership: "two", age: 70, holdingYears: 20 },
      rates,
    );
    expect(r.taxBase).toBe(360_000_000);
    expect(r.grossTax).toBe(1_920_000);
    expect(r.propertyTaxCredit).toBe(864_000);
    expect(r.oneHouseCreditRate).toBe(0);
    expect(r.total).toBe(1_267_200);
  });

  it("3주택 이상은 과표 12억 초과 구간부터 중과세율", () => {
    const two = calculateComprehensiveRealEstateTax({ totalPublishedPrice: 4_000_000_000, ownership: "two", age: 0, holdingYears: 0 }, rates);
    const three = calculateComprehensiveRealEstateTax({ totalPublishedPrice: 4_000_000_000, ownership: "threePlus", age: 0, holdingYears: 0 }, rates);
    // 과표 = (40억 − 9억) × 60% = 18.6억 → 12억 초과 6.6억에 1.3% vs 2.0%
    expect(two.taxBase).toBe(1_860_000_000);
    expect(three.grossTax - two.grossTax).toBe(Math.round(660_000_000 * 0.007));
  });

  it("세액공제 합산 최대 80%", () => {
    const r = calculateComprehensiveRealEstateTax(
      { totalPublishedPrice: 3_000_000_000, ownership: "one", age: 75, holdingYears: 20 },
      rates,
    );
    expect(r.oneHouseCreditRate).toBe(0.8);
  });
});
