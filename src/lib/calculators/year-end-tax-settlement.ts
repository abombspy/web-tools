// 연말정산 미리보기(근로소득만 있는 거주자). 소득세법 제47조(근로소득공제), 제50·51조(인적공제),
// 제51조의3(연금보험료공제), 제52조(특별소득공제), 조세특례제한법 제126조의2(신용카드 등 소득공제),
// 소득세법 제55조(세율), 제59조(근로소득세액공제), 제59조의2(자녀), 제59조의3(연금계좌),
// 제59조의4(특별세액공제·표준세액공제), 조특법 제95조의2(월세).
//
// 특별소득공제(건강·고용보험료)·특별세액공제·월세세액공제를 받는 경우와 표준세액공제(13만원)를 받는 경우를
// 둘 다 계산해 세금이 적은 쪽을 보여준다(실제 연말정산도 유리한 쪽을 선택).
//
// 단순화(UI에 명시): 주택자금·주택청약 소득공제, 의료비 본인·65세 이상·장애인 한도 제외(전부 700만원 한도),
// 교육비 대상별 한도, 정치자금 기부금, 중소기업 취업자 감면, 신용카드 문화·체육 사용분, 소비증가분 추가공제는 다루지 않는다.
// 기납부세액은 입력하지 않으면 간이세액표(100%)로 매달 뗐다고 보고 추정한다.
import { calculateSimplifiedIncomeTax, type EarnedIncomeSimplifiedTableParams } from "./earned-income-simplified-tax";
import { bracketTax, floor10, type DeductionBracket } from "./tax-utils";

type SalaryTier<T> = { maxSalary: number | null } & T;

export type YearEndSettlementParams = {
  personalDeduction: { basic: number; elderly: number; disabled: number };
  card: {
    thresholdRatio: number;
    rates: { credit: number; debitCash: number; marketTransit: number };
    /** 자녀 수 [0명, 1명, 2명 이상]별 기본 공제한도 */
    basicLimit: SalaryTier<{ byChildren: number[] }>[];
    extraLimit: SalaryTier<{ amount: number }>[];
  };
  earnedIncomeTaxCredit: {
    threshold: number;
    lowRate: number;
    highRate: number;
    limits: { upTo: number | null; from: number; start: number; slope: number; min: number }[];
  };
  childCredit: { one: number; two: number; perExtraOverTwo: number };
  pensionAccount: { cap: number; salaryThreshold: number; highRate: number; lowRate: number };
  monthlyRent: { maxSalary: number; cap: number; salaryThreshold: number; highRate: number; lowRate: number };
  insurance: { cap: number; rate: number };
  medical: { thresholdRatio: number; rate: number; cap: number };
  education: { rate: number };
  donation: { rate: number; highRate: number; highThreshold: number };
  standardCredit: number;
};

export type YearEndSettlementRates = {
  settlement: YearEndSettlementParams;
  socialInsurance: {
    nationalPension: { employeeRate: number; monthlyIncomeFloor: number; monthlyIncomeCeiling: number };
    healthInsurance: { employeeRate: number; longTermCareRateOfHealthPremium: number };
    employmentInsurance: { employeeRate: number };
  };
  simplifiedTable: EarnedIncomeSimplifiedTableParams;
  taxBrackets: DeductionBracket[];
  localIncomeTaxRate: number;
};

export type YearEndSettlementInput = {
  totalSalary: number;
  /** 본인 외 기본공제 대상 부양가족 수(배우자 포함) */
  dependents: number;
  elderly: number;
  disabled: number;
  /** 자녀세액공제 대상 자녀 수(8세 이상) */
  children: number;
  creditCard: number;
  debitCash: number;
  traditionalMarket: number;
  publicTransit: number;
  pensionAccount: number;
  monthlyRentPaid: number;
  insurancePremium: number;
  medical: number;
  education: number;
  donation: number;
  /** 올해 원천징수된 소득세(지방소득세 제외). null이면 간이세액표로 추정 */
  prepaidIncomeTax: number | null;
};

export type ScenarioResult = {
  taxBase: number;
  computedTax: number;
  earnedIncomeTaxCredit: number;
  childCredit: number;
  pensionAccountCredit: number;
  insuranceCredit: number;
  medicalCredit: number;
  educationCredit: number;
  donationCredit: number;
  rentCredit: number;
  standardCredit: number;
  determinedTax: number;
};

export type YearEndSettlementResult = {
  earnedIncomeDeduction: number;
  earnedIncome: number;
  personalDeduction: number;
  nationalPension: number;
  healthEmploymentPremium: number;
  cardDeduction: number;
  chosen: "itemized" | "standard";
  scenario: ScenarioResult;
  determinedLocalTax: number;
  prepaidIncomeTax: number;
  prepaidLocalTax: number;
  prepaidEstimated: boolean;
  /** 양수면 추가 납부, 음수면 환급 (소득세 + 지방소득세) */
  balance: number;
};

const pos = (v: number) => Math.max(0, Number.isFinite(v) ? v : 0);

function tierFor<T>(tiers: SalaryTier<T>[], salary: number) {
  return tiers.find((t) => t.maxSalary === null || salary <= t.maxSalary) ?? tiers[tiers.length - 1];
}

export function earnedIncomeDeductionOf(salary: number, p: EarnedIncomeSimplifiedTableParams) {
  const tiers = p.earnedIncomeDeduction.tiers;
  let lower = 0;
  for (const t of tiers) {
    if (t.upTo === null || salary <= t.upTo) {
      return Math.min(t.base + (salary - lower) * t.rate, p.earnedIncomeDeduction.cap);
    }
    lower = t.upTo;
  }
  return p.earnedIncomeDeduction.cap;
}

export function cardDeductionOf(input: YearEndSettlementInput, children: number, p: YearEndSettlementParams) {
  const salary = input.totalSalary;
  const credit = pos(input.creditCard);
  const debit = pos(input.debitCash);
  const mt = pos(input.traditionalMarket) + pos(input.publicTransit);
  const threshold = salary * p.card.thresholdRatio;
  if (credit + debit + mt <= threshold) return 0;

  let remaining = threshold;
  let excluded = 0;
  let mtUsedInThreshold = 0;
  for (const [amount, rate, isMt] of [
    [credit, p.card.rates.credit, false],
    [debit, p.card.rates.debitCash, false],
    [mt, p.card.rates.marketTransit, true],
  ] as const) {
    const take = Math.min(amount, remaining);
    excluded += take * rate;
    remaining -= take;
    if (isMt) mtUsedInThreshold = take;
  }
  const gross = credit * p.card.rates.credit + debit * p.card.rates.debitCash + mt * p.card.rates.marketTransit - excluded;
  const byChildren = tierFor(p.card.basicLimit, salary).byChildren;
  const basicLimit = byChildren[Math.min(children, byChildren.length - 1)];
  const basic = Math.min(gross, basicLimit);
  const extra = Math.min(
    gross - basic,
    tierFor(p.card.extraLimit, salary).amount,
    (mt - mtUsedInThreshold) * p.card.rates.marketTransit,
  );
  return Math.floor(basic + Math.max(0, extra));
}

function earnedIncomeTaxCreditOf(computedTax: number, salary: number, p: YearEndSettlementParams["earnedIncomeTaxCredit"]) {
  const raw =
    computedTax <= p.threshold
      ? computedTax * p.lowRate
      : p.threshold * p.lowRate + (computedTax - p.threshold) * p.highRate;
  const tier = p.limits.find((l) => l.upTo === null || salary <= l.upTo) ?? p.limits[p.limits.length - 1];
  const limit = Math.max(tier.start - (salary - tier.from) * tier.slope, tier.min);
  return Math.floor(Math.min(raw, limit));
}

/** 근로자 부담 4대보험(연간) — 연봉 실수령액 계산기와 같은 방식으로 월 단위 계산 후 12배 */
export function estimateSocialInsurance(salary: number, si: YearEndSettlementRates["socialInsurance"]) {
  const monthly = salary / 12;
  const np = si.nationalPension;
  const pensionBase = Math.min(Math.max(Math.floor(monthly / 1000) * 1000, np.monthlyIncomeFloor), np.monthlyIncomeCeiling);
  const pension = monthly > 0 ? floor10(pensionBase * np.employeeRate) : 0;
  const health = floor10(monthly * si.healthInsurance.employeeRate);
  const ltc = floor10(health * si.healthInsurance.longTermCareRateOfHealthPremium);
  const employment = floor10(monthly * si.employmentInsurance.employeeRate);
  return { nationalPension: pension * 12, healthEmploymentPremium: (health + ltc + employment) * 12 };
}

export function calculateYearEndSettlement(
  input: YearEndSettlementInput,
  rates: YearEndSettlementRates,
): YearEndSettlementResult {
  const p = rates.settlement;
  const salary = pos(input.totalSalary);
  const dependents = Math.floor(pos(input.dependents));
  const children = Math.floor(pos(input.children));

  const earnedIncomeDeduction = Math.floor(earnedIncomeDeductionOf(salary, rates.simplifiedTable));
  const earnedIncome = salary - earnedIncomeDeduction;
  const personalDeduction =
    p.personalDeduction.basic * (1 + dependents) +
    p.personalDeduction.elderly * Math.floor(pos(input.elderly)) +
    p.personalDeduction.disabled * Math.floor(pos(input.disabled));
  const { nationalPension, healthEmploymentPremium } = estimateSocialInsurance(salary, rates.socialInsurance);
  const cardDeduction = cardDeductionOf({ ...input, totalSalary: salary }, children, p);

  const scenario = (itemized: boolean): ScenarioResult => {
    const taxBase = Math.max(
      0,
      earnedIncome - personalDeduction - nationalPension - (itemized ? healthEmploymentPremium : 0) - cardDeduction,
    );
    const computedTax = Math.floor(bracketTax(taxBase, rates.taxBrackets));
    const earnedIncomeTaxCredit = earnedIncomeTaxCreditOf(computedTax, salary, p.earnedIncomeTaxCredit);
    const cc = p.childCredit;
    const childCredit = children === 0 ? 0 : children === 1 ? cc.one : cc.two + (children - 2) * cc.perExtraOverTwo;
    const pa = p.pensionAccount;
    const pensionAccountCredit = Math.floor(
      Math.min(pos(input.pensionAccount), pa.cap) * (salary <= pa.salaryThreshold ? pa.highRate : pa.lowRate),
    );

    let insuranceCredit = 0;
    let medicalCredit = 0;
    let educationCredit = 0;
    let donationCredit = 0;
    let rentCredit = 0;
    let standardCredit = 0;
    if (itemized) {
      insuranceCredit = Math.floor(Math.min(pos(input.insurancePremium), p.insurance.cap) * p.insurance.rate);
      medicalCredit = Math.floor(
        Math.min(Math.max(0, pos(input.medical) - salary * p.medical.thresholdRatio), p.medical.cap) * p.medical.rate,
      );
      educationCredit = Math.floor(pos(input.education) * p.education.rate);
      const d = pos(input.donation);
      donationCredit = Math.floor(
        Math.min(d, p.donation.highThreshold) * p.donation.rate +
          Math.max(0, d - p.donation.highThreshold) * p.donation.highRate,
      );
      const mr = p.monthlyRent;
      rentCredit =
        salary <= mr.maxSalary
          ? Math.floor(Math.min(pos(input.monthlyRentPaid), mr.cap) * (salary <= mr.salaryThreshold ? mr.highRate : mr.lowRate))
          : 0;
    } else {
      standardCredit = p.standardCredit;
    }

    const credits =
      earnedIncomeTaxCredit +
      childCredit +
      pensionAccountCredit +
      insuranceCredit +
      medicalCredit +
      educationCredit +
      donationCredit +
      rentCredit +
      standardCredit;
    return {
      taxBase,
      computedTax,
      earnedIncomeTaxCredit,
      childCredit,
      pensionAccountCredit,
      insuranceCredit,
      medicalCredit,
      educationCredit,
      donationCredit,
      rentCredit,
      standardCredit,
      determinedTax: floor10(Math.max(0, computedTax - credits)),
    };
  };

  const itemized = scenario(true);
  const standard = scenario(false);
  const chosen = standard.determinedTax < itemized.determinedTax ? "standard" : "itemized";
  const picked = chosen === "standard" ? standard : itemized;
  const determinedLocalTax = floor10(picked.determinedTax * rates.localIncomeTaxRate);

  let prepaidIncomeTax: number;
  let prepaidLocalTax: number;
  const prepaidEstimated = input.prepaidIncomeTax === null;
  if (input.prepaidIncomeTax === null) {
    const monthlyTax = calculateSimplifiedIncomeTax(
      { monthlyTaxablePay: salary / 12, familyCount: 1 + dependents, childrenAged8to20: children },
      rates.simplifiedTable,
      rates.taxBrackets,
    );
    prepaidIncomeTax = monthlyTax * 12;
    prepaidLocalTax = floor10(monthlyTax * rates.localIncomeTaxRate) * 12;
  } else {
    prepaidIncomeTax = pos(input.prepaidIncomeTax);
    prepaidLocalTax = floor10(prepaidIncomeTax * rates.localIncomeTaxRate);
  }

  return {
    earnedIncomeDeduction,
    earnedIncome,
    personalDeduction,
    nationalPension,
    healthEmploymentPremium,
    cardDeduction,
    chosen,
    scenario: picked,
    determinedLocalTax,
    prepaidIncomeTax,
    prepaidLocalTax,
    prepaidEstimated,
    balance: picked.determinedTax + determinedLocalTax - prepaidIncomeTax - prepaidLocalTax,
  };
}
