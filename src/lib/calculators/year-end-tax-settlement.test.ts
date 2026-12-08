import { describe, expect, it } from "vitest";
import {
  getComprehensiveIncomeTax,
  getEarnedIncomeSimplifiedTable,
  getSocialInsurance,
  getYearEndTaxSettlementRates,
} from "@/lib/rates";
import {
  calculateYearEndSettlement,
  cardDeductionOf,
  type YearEndSettlementInput,
  type YearEndSettlementRates,
} from "./year-end-tax-settlement";

const rates: YearEndSettlementRates = {
  settlement: getYearEndTaxSettlementRates("2026"),
  socialInsurance: getSocialInsurance("2026"),
  simplifiedTable: getEarnedIncomeSimplifiedTable("2026"),
  taxBrackets: getComprehensiveIncomeTax("2026").brackets,
  localIncomeTaxRate: 0.1,
};

const zero: YearEndSettlementInput = {
  totalSalary: 50_000_000,
  dependents: 0,
  elderly: 0,
  disabled: 0,
  children: 0,
  creditCard: 0,
  debitCash: 0,
  traditionalMarket: 0,
  publicTransit: 0,
  pensionAccount: 0,
  monthlyRentPaid: 0,
  insurancePremium: 0,
  medical: 0,
  education: 0,
  donation: 0,
  prepaidIncomeTax: null,
};

describe("cardDeductionOf", () => {
  it("최저사용금액(총급여 25%)은 신용카드분부터 채운다", () => {
    const input = { ...zero, totalSalary: 40_000_000, creditCard: 15_000_000, debitCash: 5_000_000, traditionalMarket: 1_000_000, publicTransit: 1_000_000 };
    // 15M×15% + 5M×30% + 2M×40% − 10M×15% = 3,050,000 → 기본한도 300만 + 추가한도 5만
    expect(cardDeductionOf(input, 0, rates.settlement)).toBe(3_050_000);
  });

  it("추가한도는 전통시장·대중교통 공제분 안에서만", () => {
    const input = { ...zero, totalSalary: 40_000_000, creditCard: 30_000_000, publicTransit: 3_000_000 };
    expect(cardDeductionOf(input, 0, rates.settlement)).toBe(4_200_000);
    const noTransit = { ...zero, totalSalary: 40_000_000, creditCard: 50_000_000 };
    expect(cardDeductionOf(noTransit, 0, rates.settlement)).toBe(3_000_000);
  });

  it("자녀 2명 이상이면 기본한도 400만원", () => {
    const input = { ...zero, totalSalary: 40_000_000, creditCard: 50_000_000 };
    expect(cardDeductionOf(input, 2, rates.settlement)).toBe(4_000_000);
  });

  it("최저사용금액 미만이면 0", () => {
    expect(cardDeductionOf({ ...zero, creditCard: 12_000_000 }, 0, rates.settlement)).toBe(0);
  });
});

describe("calculateYearEndSettlement", () => {
  it("총급여 5천만 1인 가구(공제 없음)", () => {
    const r = calculateYearEndSettlement(zero, rates);
    expect(r.earnedIncomeDeduction).toBe(12_250_000);
    expect(r.nationalPension).toBe(2_374_560); // 4,166,000 × 4.75% = 197,880 × 12
    expect(r.healthEmploymentPremium).toBe(2_483_640); // (149,790 + 19,680 + 37,500) × 12
    expect(r.chosen).toBe("itemized");
    expect(r.scenario.taxBase).toBe(31_391_800);
    expect(r.scenario.computedTax).toBe(3_448_770);
    expect(r.scenario.earnedIncomeTaxCredit).toBe(660_000);
    expect(r.scenario.determinedTax).toBe(2_788_770);
    expect(r.determinedLocalTax).toBe(278_870);
    expect(r.prepaidEstimated).toBe(true);
    expect(r.balance).toBe(r.scenario.determinedTax + r.determinedLocalTax - r.prepaidIncomeTax - r.prepaidLocalTax);
  });

  it("세액공제 항목", () => {
    const r = calculateYearEndSettlement(
      {
        ...zero,
        children: 3,
        pensionAccount: 10_000_000,
        monthlyRentPaid: 9_600_000,
        insurancePremium: 1_200_000,
        medical: 2_500_000,
        education: 1_000_000,
        donation: 1_000_000,
        prepaidIncomeTax: 3_000_000,
      },
      rates,
    );
    expect(r.scenario.childCredit).toBe(950_000);
    expect(r.scenario.pensionAccountCredit).toBe(1_350_000); // 900만 × 15%
    expect(r.scenario.rentCredit).toBe(1_632_000); // 960만 × 17%
    expect(r.scenario.insuranceCredit).toBe(120_000);
    expect(r.scenario.medicalCredit).toBe(150_000); // (250만 − 150만) × 15%
    expect(r.scenario.educationCredit).toBe(150_000);
    expect(r.scenario.donationCredit).toBe(150_000);
    expect(r.scenario.determinedTax).toBe(0);
    expect(r.prepaidLocalTax).toBe(300_000);
    expect(r.balance).toBe(-3_300_000);
  });

  it("월세 공제는 총급여 8천만원 초과면 없음", () => {
    const r = calculateYearEndSettlement({ ...zero, totalSalary: 90_000_000, monthlyRentPaid: 9_600_000 }, rates);
    expect(r.scenario.rentCredit).toBe(0);
  });

  it("특별공제가 표준세액공제보다 불리하면 표준세액공제(13만원)를 고른다", () => {
    // 저소득 근로자: 보험료 소득공제의 절세효과(6%)가 13만원보다 작다
    const r = calculateYearEndSettlement({ ...zero, totalSalary: 20_000_000 }, rates);
    expect(r.chosen).toBe("standard");
    expect(r.scenario.standardCredit).toBe(130_000);
  });
});
