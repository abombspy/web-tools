import { describe, expect, it } from "vitest";
import { calculateDsr, monthlyPayment } from "./dsr";

const base = {
  annualIncome: 60_000_000,
  existingAnnualDebtService: 0,
  annualRatePercent: 4,
  stressRatePercent: 3,
  years: 30,
  limitRatio: 0.4,
  desiredLoan: null,
};

describe("calculateDsr", () => {
  it("한도: 연 원리금 2,400만원 → 스트레스 금리 7%로 역산", () => {
    const r = calculateDsr(base);
    expect(r.availableAnnualDebtService).toBe(24_000_000);
    expect(r.appliedRatePercent).toBe(7);
    expect(monthlyPayment(r.maxLoan, 7, 360)).toBeLessThanOrEqual(2_000_000);
    expect(monthlyPayment(r.maxLoan + 10_000, 7, 360)).toBeGreaterThan(2_000_000);
    expect(r.maxLoan % 10_000).toBe(0);
    expect(r.maxLoan).toBe(300_610_000);
    expect(r.maxLoanWithoutStress).toBeGreaterThan(r.maxLoan);
  });

  it("기존 대출 원리금만큼 한도가 줄어든다", () => {
    const r = calculateDsr({ ...base, existingAnnualDebtService: 6_000_000 });
    expect(r.availableAnnualDebtService).toBe(18_000_000);
    expect(r.existingDsr).toBeCloseTo(0.1);
  });

  it("기존 대출만으로 한도 초과면 0", () => {
    expect(calculateDsr({ ...base, existingAnnualDebtService: 30_000_000 }).maxLoan).toBe(0);
  });

  it("원하는 대출금액의 DSR", () => {
    const r = calculateDsr({ ...base, desiredLoan: 300_000_000 });
    expect(r.desired?.withinLimit).toBe(true);
    expect(r.desired?.dsr).toBeCloseTo((monthlyPayment(300_000_000, 7, 360) * 12) / 60_000_000);
    const over = calculateDsr({ ...base, desiredLoan: 400_000_000 });
    expect(over.desired?.withinLimit).toBe(false);
  });

  it("금리 0%", () => {
    expect(calculateDsr({ ...base, annualRatePercent: 0, stressRatePercent: 0, years: 10 }).maxLoan).toBe(240_000_000);
  });
});
