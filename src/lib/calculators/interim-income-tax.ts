// 종합소득세 중간예납 계산기. 소득세법 제65조(중간예납), 제86조(소액 부징수), 제77조(분할납부).
// 중간예납세액 = 중간예납기준액(직전 과세기간 종합소득세 결정세액 등) × 1/2.
// 50만원 미만이면 징수하지 않고, 1천만원을 넘으면 납부기한 경과 후 2개월 이내 분납할 수 있다.
// 개인지방소득세는 중간예납 제도가 없어 계산하지 않는다(5월 확정신고 때 함께 정산).
import { floor10 } from "./tax-utils";

export type InterimIncomeTaxRates = {
  ratio: number;
  minimumCollectible: number;
  installment: { threshold: number; halfThreshold: number };
};

export type InterimIncomeTaxResult = {
  /** 중간예납세액(10원 미만 절사). 소액 부징수면 0 */
  interimTax: number;
  /** 계산상 세액(소액 부징수 판단 전) */
  computedTax: number;
  isBelowMinimum: boolean;
  /** 분납 가능한 최대 금액(1월 31일까지). 분납 대상이 아니면 0 */
  maxInstallment: number;
  /** 11월 30일까지 최소한 내야 하는 금액 */
  dueByNovember: number;
};

export function calculateInterimIncomeTax(
  baseAmount: number,
  rates: InterimIncomeTaxRates,
): InterimIncomeTaxResult {
  const computedTax = floor10(Math.max(0, baseAmount) * rates.ratio);
  const isBelowMinimum = computedTax < rates.minimumCollectible;
  const interimTax = isBelowMinimum ? 0 : computedTax;

  let maxInstallment = 0;
  if (interimTax > rates.installment.halfThreshold) {
    maxInstallment = floor10(interimTax / 2);
  } else if (interimTax > rates.installment.threshold) {
    maxInstallment = interimTax - rates.installment.threshold;
  }

  return {
    interimTax,
    computedTax,
    isBelowMinimum,
    maxInstallment,
    dueByNovember: interimTax - maxInstallment,
  };
}
