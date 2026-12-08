// 비영업용 승용차 자동차세 계산기. 지방세법 제127조(세율·차령 경감), 제128조(연세액 일시납부 공제),
// 제151조(지방교육세 = 자동차세의 30%).
//
// - 내연기관·하이브리드: 배기량(cc) × cc당 세액. 구간은 누진이 아니라 "배기량 전체"에 해당 구간 단가를 곱한다.
// - 전기·수소 등 그 밖의 승용차: 연 10만원 정액.
// - 차령 3년차부터 매년 5%씩 경감, 최대 50%(12년차 이상).
//   차령 = 과세연도 − 최초등록연도 + 1. 다만 7월 1일 이후 등록 차는 1기분(1~6월)에서 차령을 1년 적게 본다.
// - 1월에 연세액을 한꺼번에 내면 남은 기간(2/1~12/31) 비율만큼 연 5%를 공제(연납 할인).
// - 신규 등록한 해·이전·말소 등 일할 계산은 다루지 않는다.
import { floor10 } from "./tax-utils";

export type CarTaxRates = {
  perCcRates: { upToCc: number | null; ratePerCc: number }[];
  otherVehicleFlat: number;
  localEducationTaxRate: number;
  ageReduction: { startAge: number; ratePerYear: number; maxRate: number };
  annualPayment: { rate: number; januaryRemainingDays: number; daysInYear: number };
};

export type CarFuel = "combustion" | "electric";

export type CarTaxInput = {
  fuel: CarFuel;
  displacementCc: number;
  registrationYear: number;
  registrationMonth: number;
  taxYear: number;
};

export type CarTaxHalf = { age: number; reductionRate: number; carTax: number; educationTax: number; total: number };

export type CarTaxResult = {
  baseAnnualTax: number;
  ratePerCc: number | null;
  firstHalf: CarTaxHalf;
  secondHalf: CarTaxHalf;
  annualTotal: number;
  /** 1월 연납 시 공제액(자동차세 + 지방교육세 감소분) */
  januaryDiscount: number;
  januaryPayment: number;
};

function reductionRate(age: number, r: CarTaxRates["ageReduction"]): number {
  if (age < r.startAge) return 0;
  return Math.round(Math.min((age - r.startAge + 1) * r.ratePerYear, r.maxRate) * 10000) / 10000;
}

function half(base: number, age: number, rates: CarTaxRates): CarTaxHalf {
  const rate = reductionRate(age, rates.ageReduction);
  const carTax = floor10((base / 2) * (1 - rate));
  const educationTax = floor10(carTax * rates.localEducationTaxRate);
  return { age, reductionRate: rate, carTax, educationTax, total: carTax + educationTax };
}

export function calculateCarTax(input: CarTaxInput, rates: CarTaxRates): CarTaxResult {
  let base: number;
  let ratePerCc: number | null = null;
  if (input.fuel === "electric") {
    base = rates.otherVehicleFlat;
  } else {
    const cc = Math.max(0, Math.floor(input.displacementCc));
    const tier = rates.perCcRates.find((t) => t.upToCc === null || cc <= t.upToCc) ?? rates.perCcRates[rates.perCcRates.length - 1];
    ratePerCc = tier.ratePerCc;
    base = cc * tier.ratePerCc;
  }

  const ageSecond = input.taxYear - input.registrationYear + 1;
  const ageFirst = input.registrationMonth >= 7 ? ageSecond - 1 : ageSecond;
  const firstHalf = half(base, ageFirst, rates);
  const secondHalf = half(base, ageSecond, rates);
  const annualTotal = firstHalf.total + secondHalf.total;

  const ap = rates.annualPayment;
  const carTaxAnnual = firstHalf.carTax + secondHalf.carTax;
  const discountedCarTax = carTaxAnnual - floor10((carTaxAnnual * ap.rate * ap.januaryRemainingDays) / ap.daysInYear);
  const januaryPayment = discountedCarTax + floor10(discountedCarTax * rates.localEducationTaxRate);

  return {
    baseAnnualTax: base,
    ratePerCc,
    firstHalf,
    secondHalf,
    annualTotal,
    januaryDiscount: annualTotal - januaryPayment,
    januaryPayment,
  };
}
