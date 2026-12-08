import { describe, expect, it } from "vitest";
import { getInterimIncomeTaxRates } from "@/lib/rates";
import { calculateInterimIncomeTax } from "./interim-income-tax";

const rates = getInterimIncomeTaxRates("2026");

describe("calculateInterimIncomeTax", () => {
  it("직전 결정세액의 1/2", () => {
    const r = calculateInterimIncomeTax(3_000_000, rates);
    expect(r).toMatchObject({ interimTax: 1_500_000, maxInstallment: 0, dueByNovember: 1_500_000 });
  });

  it("50만원 미만이면 징수하지 않는다", () => {
    const r = calculateInterimIncomeTax(990_000, rates);
    expect(r.computedTax).toBe(495_000);
    expect(r.isBelowMinimum).toBe(true);
    expect(r.interimTax).toBe(0);
  });

  it("정확히 50만원은 징수", () => {
    expect(calculateInterimIncomeTax(1_000_000, rates).interimTax).toBe(500_000);
  });

  it("1천만~2천만원은 1천만원 초과분 분납", () => {
    const r = calculateInterimIncomeTax(30_000_000, rates);
    expect(r).toMatchObject({ interimTax: 15_000_000, maxInstallment: 5_000_000, dueByNovember: 10_000_000 });
  });

  it("2천만원 초과는 50%까지 분납", () => {
    const r = calculateInterimIncomeTax(50_000_000, rates);
    expect(r).toMatchObject({ interimTax: 25_000_000, maxInstallment: 12_500_000, dueByNovember: 12_500_000 });
  });

  it("10원 미만 절사", () => {
    expect(calculateInterimIncomeTax(1_234_567, rates).interimTax).toBe(617_280);
  });
});
