import { describe, expect, it } from "vitest";
import { calculateAnnualSalaryNetPay, type AnnualSalaryInput, type AnnualSalaryRates } from "./annual-salary-net-pay";
import {
  getComprehensiveIncomeTax,
  getEarnedIncomeSimplifiedTable,
  getIncomeTaxWithholding,
  getSocialInsurance,
} from "@/lib/rates";

const rates: AnnualSalaryRates = {
  socialInsurance: getSocialInsurance("2026"),
  localIncomeTaxRateOfIncomeTax: getIncomeTaxWithholding("2026").localIncomeTaxRateOfIncomeTax,
  simplifiedTable: getEarnedIncomeSimplifiedTable("2026"),
  taxBrackets: getComprehensiveIncomeTax("2026").brackets,
};

const base: AnnualSalaryInput = {
  annualSalary: 40_000_000,
  includesSeverance: false,
  monthlyNonTaxable: 200_000,
  familyCount: 1,
  childrenAged8to20: 0,
  withholdingRatio: 1,
};

describe("calculateAnnualSalaryNetPay (2026 요율)", () => {
  it("연봉 4,000만원·비과세 20만원·1인 가구", () => {
    const r = calculateAnnualSalaryNetPay(base, rates);
    expect(r.monthlyPay).toBe(3_333_333);
    expect(r.monthlyTaxablePay).toBe(3_133_333);
    expect(r.nationalPension).toBe(148_810); // 3,133,000 × 4.75% = 148,817.5 → 10원 미만 절사
    expect(r.healthInsurance).toBe(112_640); // × 3.595%
    expect(r.longTermCare).toBe(14_800); // 112,640 × 13.14%
    expect(r.employmentInsurance).toBe(28_190); // 3,133,333 × 0.9% = 28,199.997 → 28,190
    expect(r.incomeTax).toBe(84_620); // 간이세액표 3,120~3,140천원, 가족 1명
    expect(r.localIncomeTax).toBe(8_460);
    expect(r.totalDeduction).toBe(397_520);
    expect(r.monthlyNetPay).toBe(2_935_813);
    expect(r.annualNetPay).toBe(2_935_813 * 12);
  });

  it("원천징수 비율 80%를 고르면 소득세·지방소득세만 줄어든다", () => {
    const r = calculateAnnualSalaryNetPay({ ...base, withholdingRatio: 0.8 }, rates);
    expect(r.incomeTax).toBe(67_690); // 84,620 × 0.8 = 67,696 → 67,690
    expect(r.localIncomeTax).toBe(6_760);
    expect(r.nationalPension).toBe(148_810);
  });

  it("퇴직금 포함 연봉은 13으로 나눈다", () => {
    const r = calculateAnnualSalaryNetPay({ ...base, annualSalary: 52_000_000, includesSeverance: true }, rates);
    expect(r.monthlyPay).toBe(4_000_000);
  });

  it("국민연금은 기준소득월액 상한(659만원)에서 멈춘다", () => {
    const r = calculateAnnualSalaryNetPay({ ...base, annualSalary: 120_000_000 }, rates);
    expect(r.nationalPension).toBe(313_020); // 6,590,000 × 4.75% = 313,025 → 313,020
  });

  it("부양가족·자녀가 많을수록 소득세가 줄어든다", () => {
    const one = calculateAnnualSalaryNetPay(base, rates).incomeTax;
    const four = calculateAnnualSalaryNetPay({ ...base, familyCount: 4 }, rates).incomeTax;
    const fourWithKids = calculateAnnualSalaryNetPay({ ...base, familyCount: 4, childrenAged8to20: 2 }, rates).incomeTax;
    expect(four).toBe(30_650);
    expect(fourWithKids).toBe(0); // 30,650 - 45,830 < 0
    expect(one).toBeGreaterThan(four);
  });

  it("비과세액이 월급보다 크면 과세 월급여는 0원이고 공제도 0원", () => {
    const r = calculateAnnualSalaryNetPay({ ...base, annualSalary: 1_200_000, monthlyNonTaxable: 200_000 }, rates);
    expect(r.monthlyTaxablePay).toBe(0);
    expect(r.totalDeduction).toBe(0);
  });
});
