// 주택 양도소득세 계산기(거주자·개인). 소득세법 제89조(1세대1주택 비과세), 제95조(장기보유특별공제),
// 제103조(기본공제 250만원), 제104조(세율·다주택 중과), 시행령 제160조(고가주택 양도차익 안분).
//
// 흐름: 양도차익 → (1세대1주택 고가주택이면 12억 초과분만 과세) → 장기보유특별공제 → 기본공제 → 세율.
// - 1세대1주택 비과세: 2년 이상 보유(취득 당시 조정대상지역이면 2년 이상 거주)한 경우 양도가 12억원까지 비과세.
// - 장특공 표1(일반): 3년 이상 보유 시 연 2%, 최대 30%(15년).
//   표2(1세대1주택, 2년 이상 거주): 보유 연 4%(최대 40%) + 거주 연 4%(최대 40%), 최대 80%.
// - 단기 세율: 보유 1년 미만 70%, 2년 미만 60%(주택·입주권). 2년 이상은 기본세율(6~45%).
// - 조정대상지역 다주택 중과: 기본세율 + 가산세율(2주택 20%p, 3주택 이상 30%p), 장특공 배제.
//   중과 유예가 끝난 날(config의 surchargeFrom) 이후 양도분부터 적용. 단기세율과 중과세율 중 큰 세액.
// 분양권, 비주택, 상속·증여 취득가액 특례, 이월과세, 감면주택은 다루지 않는다.
import { bracketTax, floor10, fullYears, type DeductionBracket } from "./tax-utils";

export type CapitalGainsTaxRates = {
  brackets: DeductionBracket[];
  nonTaxableThreshold: number;
  basicDeduction: number;
  shortTermRates: { under1Year: number; under2Years: number };
  longTermDeduction: {
    general: { minYears: number; ratePerYear: number; maxRate: number };
    oneHouse: {
      minHoldingYears: number;
      minResidenceYears: number;
      holdingRatePerYear: number;
      residenceRatePerYear: number;
      maxEachRate: number;
    };
  };
  multiHomeSurcharge: { from: string; twoHomes: number; threePlusHomes: number };
  localIncomeTaxRate: number;
};

export type CapitalGainsTaxInput = {
  salePrice: number;
  acquisitionPrice: number;
  /** 필요경비(취득세·중개보수·자본적 지출 등) */
  expenses: number;
  acquisitionDate: string;
  saleDate: string;
  /** 보유 기간 중 실제 거주한 기간(년) */
  residenceYears: number;
  /** 양도일 현재 세대 보유 주택 수(이 주택 포함) */
  houseCount: 1 | 2 | 3;
  /** 1주택일 때: 취득 당시 조정대상지역이었음(비과세에 2년 거주 요건) */
  acquiredInRegulatedArea: boolean;
  /** 다주택일 때: 양도 주택이 조정대상지역에 있음(중과 판단) */
  saleInRegulatedArea: boolean;
  /** 올해 다른 양도로 기본공제를 이미 쓰지 않았음 */
  applyBasicDeduction: boolean;
};

export type CapitalGainsTaxResult = {
  gain: number;
  holdingYears: number;
  isFullyExempt: boolean;
  exemptReason: "none" | "noGain" | "oneHouse";
  /** 1세대1주택 요건 체크 결과(1주택일 때만 의미) */
  oneHouseEligible: boolean;
  taxableGain: number;
  longTermDeductionRate: number;
  longTermDeduction: number;
  capitalGainsIncome: number;
  basicDeduction: number;
  taxBase: number;
  isSurcharged: boolean;
  appliedRateLabel: "shortUnder1" | "shortUnder2" | "basic" | "surcharge";
  incomeTax: number;
  localIncomeTax: number;
  total: number;
};

export function calculateCapitalGainsTax(
  input: CapitalGainsTaxInput,
  rates: CapitalGainsTaxRates,
): CapitalGainsTaxResult {
  const gain = input.salePrice - input.acquisitionPrice - Math.max(0, input.expenses);
  const holdingYears = fullYears(input.acquisitionDate, input.saleDate);
  const residenceYears = Math.min(Math.max(0, Math.floor(input.residenceYears)), holdingYears);
  const ltd = rates.longTermDeduction;

  const oneHouseEligible =
    input.houseCount === 1 && holdingYears >= 2 && (!input.acquiredInRegulatedArea || residenceYears >= 2);

  const empty = {
    gain,
    holdingYears,
    oneHouseEligible,
    taxableGain: 0,
    longTermDeductionRate: 0,
    longTermDeduction: 0,
    capitalGainsIncome: 0,
    basicDeduction: 0,
    taxBase: 0,
    isSurcharged: false,
    appliedRateLabel: "basic" as const,
    incomeTax: 0,
    localIncomeTax: 0,
    total: 0,
  };
  if (gain <= 0) return { ...empty, isFullyExempt: true, exemptReason: "noGain" };
  if (oneHouseEligible && input.salePrice <= rates.nonTaxableThreshold) {
    return { ...empty, isFullyExempt: true, exemptReason: "oneHouse" };
  }

  const taxableGain = oneHouseEligible
    ? Math.floor((gain * (input.salePrice - rates.nonTaxableThreshold)) / input.salePrice)
    : gain;

  const isSurcharged =
    input.houseCount >= 2 && input.saleInRegulatedArea && input.saleDate >= rates.multiHomeSurcharge.from;

  let longTermDeductionRate = 0;
  if (!isSurcharged) {
    const oh = ltd.oneHouse;
    if (oneHouseEligible && holdingYears >= oh.minHoldingYears && residenceYears >= oh.minResidenceYears) {
      longTermDeductionRate =
        Math.min(holdingYears * oh.holdingRatePerYear, oh.maxEachRate) +
        Math.min(residenceYears * oh.residenceRatePerYear, oh.maxEachRate);
    } else if (holdingYears >= ltd.general.minYears) {
      longTermDeductionRate = Math.min(holdingYears * ltd.general.ratePerYear, ltd.general.maxRate);
    }
  }
  longTermDeductionRate = Math.round(longTermDeductionRate * 10000) / 10000;
  const longTermDeduction = Math.floor(taxableGain * longTermDeductionRate);
  const capitalGainsIncome = taxableGain - longTermDeduction;
  const basicDeduction = input.applyBasicDeduction ? Math.min(rates.basicDeduction, capitalGainsIncome) : 0;
  const taxBase = capitalGainsIncome - basicDeduction;

  const basic = bracketTax(taxBase, rates.brackets);
  let incomeTax = basic;
  let appliedRateLabel: CapitalGainsTaxResult["appliedRateLabel"] = "basic";
  if (holdingYears < 1) {
    incomeTax = taxBase * rates.shortTermRates.under1Year;
    appliedRateLabel = "shortUnder1";
  } else if (holdingYears < 2) {
    incomeTax = taxBase * rates.shortTermRates.under2Years;
    appliedRateLabel = "shortUnder2";
  }
  if (isSurcharged) {
    const extra = input.houseCount === 2 ? rates.multiHomeSurcharge.twoHomes : rates.multiHomeSurcharge.threePlusHomes;
    const surchargeTax = basic + taxBase * extra;
    if (surchargeTax >= incomeTax) {
      incomeTax = surchargeTax;
      appliedRateLabel = "surcharge";
    }
  }
  incomeTax = floor10(Math.max(0, incomeTax));
  const localIncomeTax = floor10(incomeTax * rates.localIncomeTaxRate);

  return {
    gain,
    holdingYears,
    isFullyExempt: false,
    exemptReason: "none",
    oneHouseEligible,
    taxableGain,
    longTermDeductionRate,
    longTermDeduction,
    capitalGainsIncome,
    basicDeduction,
    taxBase,
    isSurcharged,
    appliedRateLabel,
    incomeTax,
    localIncomeTax,
    total: incomeTax + localIncomeTax,
  };
}
