// 소득세법 시행령 [별표 2] 근로소득 간이세액표를 산식으로 재현한다.
// plan.md §4.1 / to-do.md §5.1 "연봉 실수령액 계산기"에서 사용.
//
// 별표2는 표의 세액이 "근로소득공제, 기본공제, 특별소득공제 및 특별세액공제 중 일부,
// 연금보험료공제, 근로소득세액공제와 해당 세율을 반영하여 계산한 금액"이라고만 밝힌다.
// 산식 파라미터(config/rates/tax.json의 earnedIncomeSimplifiedTable)는 별표 원문의
// 646개 구간 × 공제대상가족 1~11명 = 7,106칸과 대조해 확정했다 — 7,099칸 정확히 일치,
// 나머지 7칸은 10원 차이(earned-income-simplified-tax.test.ts가 전체 표로 검증).
//
// 표 재현을 위해 지키는 규칙:
// - 월급여액이 속한 표 구간의 "중간값"으로 계산한다(표가 구간별 대표값이므로).
// - 월급여 1,000만원(10,000천원) 초과는 별표의 구간별 산식을 쓴다.
// - 월 세액 10원 미만 절사, 1,000원 미만은 0원(소액부징수).

export type EarnedIncomeSimplifiedTableParams = {
  rowSteps: { fromThousand: number; toThousand: number; stepThousand: number }[];
  earnedIncomeDeduction: {
    tiers: { upTo: number | null; base: number; rate: number }[];
    cap: number;
  };
  personalDeductionPerPerson: number;
  pensionDeduction: { rate: number; monthlyFloor: number; monthlyCeiling: number };
  specialDeduction: {
    /** 공제대상가족 [1명, 2명, 3명 이상] */
    baseByFamily: number[];
    tiers: { upTo: number; rateByFamily: number[]; minusRateOver30M: number }[];
    threePlusExtraRateOver40M: number;
  };
  earnedIncomeTaxCredit: {
    lowRate: number;
    threshold: number;
    highRate: number;
    limits: { upTo: number; from: number; start: number; slope: number; min: number }[];
  };
  smallAmountExemption: number;
  /** 월급여 10,000천원인 경우의 세액(별표 원문 값), 공제대상가족 1~11명 */
  at10000Thousand: number[];
  over10000Thousand: {
    upToThousand: number | null;
    overThousand: number;
    add: number;
    rate: number;
    factor: number;
  }[];
  childDeduction: { one: number; two: number; perExtraOverTwo: number };
};

export type TaxBracket = { upTo: number | null; rate: number; deduction: number };

// 부동소수점 오차(예: 0.15×x가 ...9.9999로 계산되는 경우)로 절사 결과가 10원 내려가지 않도록
// 미세 보정값을 더한 뒤 절사한다.
const floor10 = (v: number) => Math.floor(v / 10 + 1e-9) * 10;

function basicTax(taxBase: number, brackets: TaxBracket[]): number {
  if (taxBase <= 0) return 0;
  const bracket = brackets.find((b) => b.upTo === null || taxBase <= b.upTo) ?? brackets[brackets.length - 1];
  return taxBase * bracket.rate - bracket.deduction;
}

function earnedIncomeDeduction(totalPay: number, p: EarnedIncomeSimplifiedTableParams): number {
  const tiers = p.earnedIncomeDeduction.tiers;
  let prevUpTo = 0;
  for (const tier of tiers) {
    if (tier.upTo === null || totalPay <= tier.upTo) {
      return Math.min(tier.base + (totalPay - prevUpTo) * tier.rate, p.earnedIncomeDeduction.cap);
    }
    prevUpTo = tier.upTo;
  }
  return p.earnedIncomeDeduction.cap;
}

function specialDeduction(totalPay: number, family: number, p: EarnedIncomeSimplifiedTableParams): number {
  const sd = p.specialDeduction;
  const idx = Math.min(family, 3) - 1;
  const tier = sd.tiers.find((t) => totalPay <= t.upTo);
  if (!tier) return 0;
  let amount = sd.baseByFamily[idx] + totalPay * tier.rateByFamily[idx];
  amount -= Math.max(0, totalPay - 30_000_000) * tier.minusRateOver30M;
  if (family >= 3) {
    amount += Math.max(0, totalPay - 40_000_000) * sd.threePlusExtraRateOver40M;
  }
  return amount;
}

function earnedIncomeTaxCredit(calculatedTax: number, totalPay: number, p: EarnedIncomeSimplifiedTableParams) {
  const c = p.earnedIncomeTaxCredit;
  const credit =
    calculatedTax <= c.threshold
      ? calculatedTax * c.lowRate
      : c.threshold * c.lowRate + (calculatedTax - c.threshold) * c.highRate;
  const limit = c.limits.find((l) => totalPay <= l.upTo) ?? c.limits[c.limits.length - 1];
  const cap = Math.max(limit.start - (totalPay - limit.from) * limit.slope, limit.min);
  return Math.min(credit, cap);
}

/** 표 구간 [이상, 미만)의 중간값(원). 표 범위 밖이면 null. */
export function tableRowMidpoint(monthlyPay: number, p: EarnedIncomeSimplifiedTableParams): number | null {
  const thousand = monthlyPay / 1000;
  for (const step of p.rowSteps) {
    if (thousand >= step.fromThousand && thousand < step.toThousand) {
      const lo = step.fromThousand + Math.floor((thousand - step.fromThousand) / step.stepThousand) * step.stepThousand;
      return (lo + step.stepThousand / 2) * 1000;
    }
  }
  return null;
}

/** 월급여 m원(구간 대표값), 공제대상가족 family명(1~11)일 때의 산식 세액 */
function formulaTax(m: number, family: number, p: EarnedIncomeSimplifiedTableParams, brackets: TaxBracket[]) {
  const totalPay = m * 12;
  const earnedIncome = totalPay - earnedIncomeDeduction(totalPay, p);
  const pensionBase = Math.min(Math.max(m, p.pensionDeduction.monthlyFloor), p.pensionDeduction.monthlyCeiling);
  const pension = floor10(pensionBase * p.pensionDeduction.rate) * 12;
  const taxBase =
    earnedIncome - p.personalDeductionPerPerson * family - pension - specialDeduction(totalPay, family, p);
  if (taxBase <= 0) return 0;
  const calculated = basicTax(taxBase, brackets);
  const annual = calculated - earnedIncomeTaxCredit(calculated, totalPay, p);
  const monthly = floor10(annual / 12);
  return monthly >= p.smallAmountExemption ? monthly : 0;
}

/** 공제대상가족 1~11명 기준 표 세액(자녀 차감 전). */
function tableTaxUpTo11(monthlyPay: number, family: number, p: EarnedIncomeSimplifiedTableParams, brackets: TaxBracket[]) {
  const thousand = monthlyPay / 1000;
  const first = p.rowSteps[0].fromThousand;
  const last = p.rowSteps[p.rowSteps.length - 1].toThousand;
  if (thousand < first) return 0;
  if (thousand < last) {
    const mid = tableRowMidpoint(monthlyPay, p);
    return mid === null ? 0 : formulaTax(mid, family, p, brackets);
  }
  const at10000 = p.at10000Thousand[family - 1];
  if (thousand === last) return at10000;
  const tier =
    p.over10000Thousand.find((t) => t.upToThousand === null || thousand <= t.upToThousand) ??
    p.over10000Thousand[p.over10000Thousand.length - 1];
  const excess = monthlyPay - tier.overThousand * 1000;
  return floor10(at10000 + tier.add + excess * tier.factor * tier.rate);
}

export type SimplifiedTaxInput = {
  /** 비과세·학자금 제외 월급여액(원) */
  monthlyTaxablePay: number;
  /** 공제대상가족 수(본인·배우자 각각 1명 포함), 1 이상 */
  familyCount: number;
  /** 공제대상가족 중 8세 이상 20세 이하 자녀 수 */
  childrenAged8to20: number;
};

/** 간이세액표상 월 근로소득세(원천징수 비율 100% 기준). */
export function calculateSimplifiedIncomeTax(
  input: SimplifiedTaxInput,
  p: EarnedIncomeSimplifiedTableParams,
  brackets: TaxBracket[],
): number {
  const family = Math.max(1, Math.floor(input.familyCount));
  let tax: number;
  if (family <= 11) {
    tax = tableTaxUpTo11(input.monthlyTaxablePay, family, p, brackets);
  } else {
    // 별표2 비고 4: 11명 세액 - (10명 세액 - 11명 세액) × 11명 초과 인원
    const t11 = tableTaxUpTo11(input.monthlyTaxablePay, 11, p, brackets);
    const t10 = tableTaxUpTo11(input.monthlyTaxablePay, 10, p, brackets);
    tax = t11 - (t10 - t11) * (family - 11);
  }

  const children = Math.max(0, Math.floor(input.childrenAged8to20));
  const cd = p.childDeduction;
  const childDeduction =
    children === 0 ? 0 : children === 1 ? cd.one : cd.two + (children - 2) * cd.perExtraOverTwo;
  return Math.max(0, tax - childDeduction);
}
