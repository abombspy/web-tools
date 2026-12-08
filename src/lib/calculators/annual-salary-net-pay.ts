// 연봉 → 월 실수령액. to-do.md §5.1 "연봉 실수령액 계산기".
//
// 월급여 = 연봉 ÷ 12(퇴직금 포함 연봉이면 ÷ 13), 과세 월급여 = 월급여 − 비과세액.
// 4대보험은 과세 월급여(보수월액) 기준, 근로소득세는 간이세액표(earned-income-simplified-tax.ts),
// 지방소득세는 근로소득세의 10%. 보험료·세액은 10원 미만 절사.
//
// 반영하지 않는 것(UI에 명시): 건강보험 보수월액 상한, 국민연금 기준소득월액의 천원 미만 절사 외 세부 규정,
// 상여금 지급 시기에 따른 월별 차이, 연말정산으로 정산되는 차액.
import {
  calculateSimplifiedIncomeTax,
  type EarnedIncomeSimplifiedTableParams,
  type TaxBracket,
} from "./earned-income-simplified-tax";

export type AnnualSalaryRates = {
  socialInsurance: {
    nationalPension: { employeeRate: number; monthlyIncomeFloor: number; monthlyIncomeCeiling: number };
    healthInsurance: { employeeRate: number; longTermCareRateOfHealthPremium: number };
    employmentInsurance: { employeeRate: number };
  };
  localIncomeTaxRateOfIncomeTax: number;
  simplifiedTable: EarnedIncomeSimplifiedTableParams;
  taxBrackets: TaxBracket[];
};

/** 근로자가 원천징수 비율을 80%/100%/120% 중 선택할 수 있다(소득세법 시행령 제194조). */
export type WithholdingRatio = 0.8 | 1 | 1.2;

export type AnnualSalaryInput = {
  annualSalary: number;
  /** 연봉에 퇴직금이 포함돼 있으면 13으로 나눈다 */
  includesSeverance: boolean;
  /** 월 비과세액(식대 등) */
  monthlyNonTaxable: number;
  familyCount: number;
  childrenAged8to20: number;
  withholdingRatio: WithholdingRatio;
};

export type AnnualSalaryResult = {
  monthlyPay: number;
  monthlyTaxablePay: number;
  nationalPension: number;
  healthInsurance: number;
  longTermCare: number;
  employmentInsurance: number;
  incomeTax: number;
  localIncomeTax: number;
  totalDeduction: number;
  monthlyNetPay: number;
  /** 월 실수령액 × 12 (퇴직금 포함 연봉이면 퇴직금 1/13은 제외된 금액) */
  annualNetPay: number;
};

const floor10 = (v: number) => Math.floor(v / 10 + 1e-9) * 10;

export function calculateAnnualSalaryNetPay(
  input: AnnualSalaryInput,
  rates: AnnualSalaryRates,
): AnnualSalaryResult {
  const monthlyPay = Math.floor(input.annualSalary / (input.includesSeverance ? 13 : 12));
  const monthlyTaxablePay = Math.max(0, monthlyPay - Math.max(0, input.monthlyNonTaxable));

  const np = rates.socialInsurance.nationalPension;
  // 기준소득월액: 천원 미만 절사 후 상·하한 적용
  const pensionBase = Math.min(
    Math.max(Math.floor(monthlyTaxablePay / 1000) * 1000, np.monthlyIncomeFloor),
    np.monthlyIncomeCeiling,
  );
  const nationalPension = monthlyTaxablePay > 0 ? floor10(pensionBase * np.employeeRate) : 0;

  const hi = rates.socialInsurance.healthInsurance;
  const healthInsurance = floor10(monthlyTaxablePay * hi.employeeRate);
  const longTermCare = floor10(healthInsurance * hi.longTermCareRateOfHealthPremium);
  const employmentInsurance = floor10(
    monthlyTaxablePay * rates.socialInsurance.employmentInsurance.employeeRate,
  );

  const tableTax = calculateSimplifiedIncomeTax(
    {
      monthlyTaxablePay,
      familyCount: input.familyCount,
      childrenAged8to20: input.childrenAged8to20,
    },
    rates.simplifiedTable,
    rates.taxBrackets,
  );
  const incomeTax = floor10(tableTax * input.withholdingRatio);
  const localIncomeTax = floor10(incomeTax * rates.localIncomeTaxRateOfIncomeTax);

  const totalDeduction =
    nationalPension + healthInsurance + longTermCare + employmentInsurance + incomeTax + localIncomeTax;
  const monthlyNetPay = monthlyPay - totalDeduction;

  return {
    monthlyPay,
    monthlyTaxablePay,
    nationalPension,
    healthInsurance,
    longTermCare,
    employmentInsurance,
    incomeTax,
    localIncomeTax,
    totalDeduction,
    monthlyNetPay,
    annualNetPay: monthlyNetPay * 12,
  };
}
