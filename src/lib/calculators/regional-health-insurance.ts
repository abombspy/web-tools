// 지역가입자 건강보험료 계산기. 국민건강보험법 제72조(보험료부과점수), 시행령 제41조(소득 평가),
// 제42조·[별표 4](재산보험료부과점수), 제44조(보험료율·재산보험료부과점수당 금액), 제32조(최저보험료).
//
// 월 보험료 = 소득월액 × 보험료율 + 재산점수 × 점수당 금액 (2024.2. 자동차 보험료 폐지 이후 기준).
// - 소득월액 = (사업·이자·배당·기타소득 100% + 근로·연금소득 50%) ÷ 12
// - 연소득이 하한(연 336만원) 이하이면 소득보험료 대신 최저보험료를 부과
// - 재산 = 재산세 과세표준 합계 + 전월세(보증금 + 월세×40)×30% − 기본공제 1억원 → [별표 4] 60등급 점수
// - 장기요양보험료 = 건강보험료 × 장기요양보험료율(건강보험료 대비 비율)
// 보험료 상한, 경감(노인·장애인 세대 등), 피부양자 자격 판정은 다루지 않는다.
import { floor10 } from "./tax-utils";

export type RegionalHealthInsuranceRates = {
  /** 건강보험료율(지역가입자는 전액 본인 부담) */
  premiumRate: number;
  longTermCareRateOfHealthPremium: number;
  pointValue: number;
  minimumMonthlyPremium: number;
  minimumIncomeAnnual: number;
  wageAndPensionIncomeRatio: number;
  rentalValuation: { monthlyRentMultiplier: number; ratio: number };
  propertyBasicDeduction: number;
  /** [별표 4] 재산 등급표: 공제 후 재산금액 상한(원) → 점수. 마지막 등급은 upTo null */
  propertyScoreTable: { upTo: number | null; score: number }[];
};

export type RegionalHealthInsuranceInput = {
  /** 연간 사업·이자·배당·기타소득 금액(필요경비 차감 후) */
  businessEtcIncome: number;
  /** 연간 근로·연금소득(총급여·총연금액) */
  wageAndPensionIncome: number;
  /** 보유 토지·건축물·주택 재산세 과세표준 합계 */
  propertyTaxBase: number;
  /** 임차 주택 보증금 */
  rentDeposit: number;
  /** 임차 주택 월세 */
  monthlyRent: number;
};

export type RegionalHealthInsuranceResult = {
  monthlyIncome: number;
  incomePremium: number;
  isMinimumApplied: boolean;
  propertyAmount: number;
  propertyAfterDeduction: number;
  propertyScore: number;
  propertyGrade: number;
  propertyPremium: number;
  healthPremium: number;
  longTermCarePremium: number;
  total: number;
};

export function propertyScore(amountAfterDeduction: number, table: RegionalHealthInsuranceRates["propertyScoreTable"]) {
  if (amountAfterDeduction <= 0) return { grade: 0, score: 0 };
  const index = table.findIndex((row) => row.upTo === null || amountAfterDeduction <= row.upTo);
  const i = index === -1 ? table.length - 1 : index;
  return { grade: i + 1, score: table[i].score };
}

export function calculateRegionalHealthInsurance(
  input: RegionalHealthInsuranceInput,
  rates: RegionalHealthInsuranceRates,
): RegionalHealthInsuranceResult {
  const annualIncome =
    Math.max(0, input.businessEtcIncome) + Math.max(0, input.wageAndPensionIncome) * rates.wageAndPensionIncomeRatio;
  const monthlyIncome = Math.floor(annualIncome / 12);
  const isMinimumApplied = annualIncome <= rates.minimumIncomeAnnual;
  const incomePremium = isMinimumApplied
    ? rates.minimumMonthlyPremium
    : floor10(monthlyIncome * rates.premiumRate);

  const rental =
    (Math.max(0, input.rentDeposit) + Math.max(0, input.monthlyRent) * rates.rentalValuation.monthlyRentMultiplier) *
    rates.rentalValuation.ratio;
  const propertyAmount = Math.max(0, input.propertyTaxBase) + rental;
  const propertyAfterDeduction = Math.max(0, propertyAmount - rates.propertyBasicDeduction);
  const { grade, score } = propertyScore(propertyAfterDeduction, rates.propertyScoreTable);
  const propertyPremium = floor10(score * rates.pointValue);

  const healthPremium = incomePremium + propertyPremium;
  const longTermCarePremium = floor10(healthPremium * rates.longTermCareRateOfHealthPremium);

  return {
    monthlyIncome,
    incomePremium,
    isMinimumApplied,
    propertyAmount,
    propertyAfterDeduction,
    propertyScore: score,
    propertyGrade: grade,
    propertyPremium,
    healthPremium,
    longTermCarePremium,
    total: healthPremium + longTermCarePremium,
  };
}
