import { describe, expect, it } from "vitest";
import { getRegionalHealthInsuranceRates } from "@/lib/rates";
import { calculateRegionalHealthInsurance, propertyScore } from "./regional-health-insurance";

const rates = getRegionalHealthInsuranceRates("2026");
const zero = { businessEtcIncome: 0, wageAndPensionIncome: 0, propertyTaxBase: 0, rentDeposit: 0, monthlyRent: 0 };

describe("regional-health-insurance", () => {
  it("보험료율은 7.19%", () => {
    expect(rates.premiumRate).toBe(0.0719);
    expect(rates.propertyScoreTable).toHaveLength(60);
  });

  it("재산 등급표 경계", () => {
    expect(propertyScore(0, rates.propertyScoreTable)).toEqual({ grade: 0, score: 0 });
    expect(propertyScore(4_500_000, rates.propertyScoreTable)).toEqual({ grade: 1, score: 22 });
    expect(propertyScore(4_500_001, rates.propertyScoreTable)).toEqual({ grade: 2, score: 44 });
    expect(propertyScore(100_000_000, rates.propertyScoreTable)).toEqual({ grade: 18, score: 439 });
    expect(propertyScore(10_000_000_000, rates.propertyScoreTable)).toEqual({ grade: 60, score: 2341 });
  });

  it("사업소득 2,400만 + 재산 과표 2억", () => {
    const r = calculateRegionalHealthInsurance({ ...zero, businessEtcIncome: 24_000_000, propertyTaxBase: 200_000_000 }, rates);
    expect(r.monthlyIncome).toBe(2_000_000);
    expect(r.incomePremium).toBe(143_800);
    expect(r.propertyAfterDeduction).toBe(100_000_000);
    expect(r.propertyScore).toBe(439);
    expect(r.propertyPremium).toBe(92_840); // 439 × 211.5 = 92,848.5
    expect(r.healthPremium).toBe(236_640);
    expect(r.longTermCarePremium).toBe(31_090); // × 13.14%
    expect(r.total).toBe(267_730);
  });

  it("근로·연금소득은 50%만 반영", () => {
    const r = calculateRegionalHealthInsurance({ ...zero, wageAndPensionIncome: 24_000_000 }, rates);
    expect(r.monthlyIncome).toBe(1_000_000);
  });

  it("연소득 336만원 이하면 최저보험료", () => {
    const r = calculateRegionalHealthInsurance({ ...zero, businessEtcIncome: 3_000_000 }, rates);
    expect(r.isMinimumApplied).toBe(true);
    expect(r.incomePremium).toBe(20_160);
  });

  it("전월세 평가: (보증금 + 월세×40) × 30% 후 1억 공제", () => {
    const r = calculateRegionalHealthInsurance({ ...zero, businessEtcIncome: 12_000_000, rentDeposit: 300_000_000, monthlyRent: 500_000 }, rates);
    expect(r.propertyAmount).toBe(96_000_000);
    expect(r.propertyScore).toBe(0);
  });
});
