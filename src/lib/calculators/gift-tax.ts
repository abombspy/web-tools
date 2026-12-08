// 증여세 계산기(거주자가 받는 경우). 상속세 및 증여세법 제26조(세율), 제47조(10년 합산),
// 제53조(증여재산공제), 제53조의2(혼인·출산 증여재산공제), 제57조(세대생략 할증), 제58조(납부세액공제),
// 제69조(신고세액공제 3%), 제55조②(과세표준 50만원 미만 부과 안 함).
//
// 단순화: 같은 증여자(직계존속은 배우자 포함)로부터 10년 내 받은 금액을 한 칸으로 입력받고,
// 그때 낸 증여세(납부세액공제)는 입력이 없으면 이전 증여분만으로 계산한 세액으로 추정한다.
// 감정평가수수료 공제, 부담부증여, 비거주자, 창업·가업 특례는 다루지 않는다.
import { bracketTax, floor10, type DeductionBracket } from "./tax-utils";

export type GiftRelation =
  | "spouse"
  | "parentToAdultChild"
  | "parentToMinorChild"
  | "childToParent"
  | "otherRelative"
  | "other";

export type GiftTaxRates = {
  brackets: DeductionBracket[];
  deductions: Record<GiftRelation, number>;
  marriageBirthDeduction: number;
  generationSkipping: { rate: number; minorOver: number; minorRate: number };
  filingCreditRate: number;
  minimumTaxBase: number;
};

export type GiftTaxInput = {
  amount: number;
  relation: GiftRelation;
  /** 같은 증여자(그룹)로부터 최근 10년간 이미 받은 증여재산가액 */
  priorGifts: number;
  /** 그때 낸 증여세. null이면 추정 */
  priorTaxPaid: number | null;
  /** 혼인·출산 증여재산공제(직계존속 → 자녀) 적용 금액. 최대 1억 */
  marriageBirthDeduction: number;
  /** 증여자가 조부모 등 세대를 건너뛴 경우(부모 생존) */
  generationSkipping: boolean;
  /** 신고기한(증여일이 속한 달 말일부터 3개월) 내 신고 여부 */
  fileOnTime: boolean;
};

export type GiftTaxResult = {
  totalGifts: number;
  deduction: number;
  taxBase: number;
  computedTax: number;
  surcharge: number;
  priorTaxCredit: number;
  filingCredit: number;
  payable: number;
};

export function calculateGiftTax(input: GiftTaxInput, rates: GiftTaxRates): GiftTaxResult {
  const amount = Math.max(0, input.amount);
  const prior = Math.max(0, input.priorGifts);
  const totalGifts = amount + prior;
  const canMarriageBirth = input.relation === "parentToAdultChild" || input.relation === "parentToMinorChild";
  const mb = canMarriageBirth ? Math.min(Math.max(0, input.marriageBirthDeduction), rates.marriageBirthDeduction) : 0;
  const deduction = Math.min(totalGifts, rates.deductions[input.relation] + mb);
  const rawBase = totalGifts - deduction;
  const taxBase = rawBase < rates.minimumTaxBase ? 0 : rawBase;

  const computedTax = Math.floor(bracketTax(taxBase, rates.brackets));
  let surcharge = 0;
  if (input.generationSkipping && computedTax > 0) {
    const gs = rates.generationSkipping;
    const rate = input.relation === "parentToMinorChild" && amount > gs.minorOver ? gs.minorRate : gs.rate;
    // 할증은 이번 증여분 비율만큼만(합산된 이전 증여분은 이미 과세됨)
    surcharge = Math.floor(computedTax * rate * (amount / totalGifts));
  }

  let priorTaxCredit = 0;
  if (prior > 0) {
    const estimated = Math.floor(bracketTax(Math.max(0, prior - rates.deductions[input.relation] - mb), rates.brackets));
    priorTaxCredit = Math.min(input.priorTaxPaid ?? estimated, computedTax + surcharge);
  }

  const afterCredit = computedTax + surcharge - priorTaxCredit;
  const filingCredit = input.fileOnTime ? Math.floor(afterCredit * rates.filingCreditRate) : 0;
  const payable = floor10(Math.max(0, afterCredit - filingCredit));

  return { totalGifts, deduction, taxBase, computedTax, surcharge, priorTaxCredit, filingCredit, payable };
}
