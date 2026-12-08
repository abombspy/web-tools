// DSR(총부채원리금상환비율) 대출한도 계산기. 은행업감독규정 등 금융위원회 DSR 규제.
// DSR = (모든 대출의 연간 원리금 상환액) ÷ 연소득. 차주단위 한도는 은행 40%, 제2금융권 50%.
// 스트레스 DSR: 신규 대출의 원리금을 "실제 금리 + 스트레스 금리"로 계산해 한도를 줄인다.
//
// 신규 대출은 원리금균등 분할상환만 다룬다. 기존 대출은 연간 원리금 상환액을 직접 입력받는다
// (전세대출·마이너스통장 등은 금융기관마다 산정 방식이 달라 사용자가 확인한 금액을 넣는다).

export type DsrRates = {
  limitRatio: { bank: number; nonBank: number };
  stressRate: { capitalArea: number; nonCapitalArea: number };
};

export type DsrInput = {
  annualIncome: number;
  existingAnnualDebtService: number;
  annualRatePercent: number;
  stressRatePercent: number;
  years: number;
  limitRatio: number;
  /** 원하는 대출금액(선택). 주어지면 그 금액의 DSR을 함께 계산 */
  desiredLoan: number | null;
};

export type DsrResult = {
  maxAnnualDebtService: number;
  availableAnnualDebtService: number;
  appliedRatePercent: number;
  /** 스트레스 금리를 반영한 최대 대출 원금(만원 미만 절사) */
  maxLoan: number;
  /** 스트레스 금리 없이 계산했을 때의 최대 대출 원금 — 비교용 */
  maxLoanWithoutStress: number;
  /** 최대 대출을 실제 금리로 갚을 때의 월 상환액 */
  monthlyPaymentAtMax: number;
  existingDsr: number;
  desired: { dsr: number; monthlyPayment: number; withinLimit: boolean } | null;
};

function annuityFactor(monthlyRate: number, months: number) {
  if (monthlyRate === 0) return months;
  return (1 - (1 + monthlyRate) ** -months) / monthlyRate;
}

export function monthlyPayment(principal: number, annualRatePercent: number, months: number) {
  return principal / annuityFactor(annualRatePercent / 100 / 12, months);
}

export function calculateDsr(input: DsrInput): DsrResult {
  const months = Math.round(input.years * 12);
  const appliedRatePercent = input.annualRatePercent + input.stressRatePercent;
  const maxAnnualDebtService = input.annualIncome * input.limitRatio;
  const availableAnnualDebtService = Math.max(0, maxAnnualDebtService - input.existingAnnualDebtService);

  const loanFor = (ratePercent: number) =>
    Math.floor((availableAnnualDebtService / 12) * annuityFactor(ratePercent / 100 / 12, months) / 10000) * 10000;
  const maxLoan = loanFor(appliedRatePercent);
  const maxLoanWithoutStress = loanFor(input.annualRatePercent);

  let desired: DsrResult["desired"] = null;
  if (input.desiredLoan !== null && input.desiredLoan > 0) {
    const stressed = monthlyPayment(input.desiredLoan, appliedRatePercent, months);
    const dsr = (input.existingAnnualDebtService + stressed * 12) / input.annualIncome;
    desired = {
      dsr,
      monthlyPayment: Math.round(monthlyPayment(input.desiredLoan, input.annualRatePercent, months)),
      withinLimit: dsr <= input.limitRatio + 1e-12,
    };
  }

  return {
    maxAnnualDebtService: Math.floor(maxAnnualDebtService),
    availableAnnualDebtService: Math.floor(availableAnnualDebtService),
    appliedRatePercent,
    maxLoan,
    maxLoanWithoutStress,
    monthlyPaymentAtMax: Math.round(monthlyPayment(maxLoan, input.annualRatePercent, months)),
    existingDsr: input.annualIncome > 0 ? input.existingAnnualDebtService / input.annualIncome : 0,
    desired,
  };
}
