// 주택분 종합부동산세 계산기(개인). 종합부동산세법 제8조(과세표준), 제9조(세율·세액공제),
// 시행령 제4조의3(재산세 중복분 공제), 농어촌특별세법 제5조(종부세액의 20%).
//
// 과세표준 = (주택 공시가격 합계 − 기본공제[1세대1주택 12억, 그 외 9억]) × 공정시장가액비율
// 산출세액 = 세율표(2주택 이하 / 3주택 이상) 적용 − 재산세 중복분
// 1세대1주택: 고령자(만 60세~) + 장기보유(5년~) 세액공제, 합산 최대 80%.
//
// 단순화:
// - 재산세는 모든 주택 공시가격을 합쳐 1채처럼 계산한다(1주택이면 정확, 다주택은 근사).
//   중복분 공제액 = min(재산세, (공시가격 합계 − 기본공제) × 종부세 공정비율 × 재산세 공정비율 × 재산세 최고세율)
// - 세부담 상한(전년 대비 150%), 합산배제 주택, 법인, 부부 공동명의 특례는 다루지 않는다.
import { floor10, progressiveTax, type MarginalBracket } from "./tax-utils";

export type ComprehensiveRealEstateTaxRates = {
  basicDeduction: { general: number; oneHouse: number };
  fairMarketRatio: number;
  brackets: { upToTwoHomes: MarginalBracket[]; threePlusHomes: MarginalBracket[] };
  oneHouseCredit: {
    age: { minAge: number; rate: number }[];
    holding: { minYears: number; rate: number }[];
    maxCombined: number;
  };
  ruralSpecialTaxRate: number;
  propertyTax: {
    fairMarketRatio: { general: number; oneHouse: number };
    brackets: MarginalBracket[];
  };
};

export type ComprehensiveRealEstateTaxInput = {
  /** 세대(본인 명의) 보유 주택 공시가격 합계 */
  totalPublishedPrice: number;
  /** "one" = 1세대1주택, "two" = 2주택 이하(1주택 특례 아님), "threePlus" = 3주택 이상 */
  ownership: "one" | "two" | "threePlus";
  age: number;
  holdingYears: number;
};

export type ComprehensiveRealEstateTaxResult = {
  deduction: number;
  taxBase: number;
  grossTax: number;
  propertyTaxEstimate: number;
  propertyTaxCredit: number;
  computedTax: number;
  ageCreditRate: number;
  holdingCreditRate: number;
  oneHouseCreditRate: number;
  oneHouseCredit: number;
  comprehensiveTax: number;
  ruralSpecialTax: number;
  total: number;
};

function rateFor<T extends { rate: number }>(value: number, table: (T & ({ minAge: number } | { minYears: number }))[]) {
  let rate = 0;
  for (const row of table) {
    const min = "minAge" in row ? row.minAge : row.minYears;
    if (value >= min) rate = row.rate;
  }
  return rate;
}

export function calculateComprehensiveRealEstateTax(
  input: ComprehensiveRealEstateTaxInput,
  rates: ComprehensiveRealEstateTaxRates,
): ComprehensiveRealEstateTaxResult {
  const isOne = input.ownership === "one";
  const price = Math.max(0, input.totalPublishedPrice);
  const deduction = isOne ? rates.basicDeduction.oneHouse : rates.basicDeduction.general;
  const excess = Math.max(0, price - deduction);
  const taxBase = Math.floor(excess * rates.fairMarketRatio);
  const brackets = input.ownership === "threePlus" ? rates.brackets.threePlusHomes : rates.brackets.upToTwoHomes;
  const grossTax = Math.floor(progressiveTax(taxBase, brackets));

  const ptRatio = isOne ? rates.propertyTax.fairMarketRatio.oneHouse : rates.propertyTax.fairMarketRatio.general;
  const propertyTaxEstimate = Math.floor(progressiveTax(price * ptRatio, rates.propertyTax.brackets));
  const topPropertyRate = rates.propertyTax.brackets[rates.propertyTax.brackets.length - 1].rate;
  const propertyTaxCredit = Math.min(propertyTaxEstimate, Math.floor(taxBase * ptRatio * topPropertyRate), grossTax);
  const computedTax = grossTax - propertyTaxCredit;

  const ageCreditRate = isOne ? rateFor(input.age, rates.oneHouseCredit.age) : 0;
  const holdingCreditRate = isOne ? rateFor(input.holdingYears, rates.oneHouseCredit.holding) : 0;
  const oneHouseCreditRate = Math.min(ageCreditRate + holdingCreditRate, rates.oneHouseCredit.maxCombined);
  const oneHouseCredit = Math.floor(computedTax * oneHouseCreditRate);

  const comprehensiveTax = floor10(computedTax - oneHouseCredit);
  const ruralSpecialTax = floor10(comprehensiveTax * rates.ruralSpecialTaxRate);

  return {
    deduction,
    taxBase,
    grossTax,
    propertyTaxEstimate,
    propertyTaxCredit,
    computedTax,
    ageCreditRate,
    holdingCreditRate,
    oneHouseCreditRate,
    oneHouseCredit,
    comprehensiveTax,
    ruralSpecialTax,
    total: comprehensiveTax + ruralSpecialTax,
  };
}
