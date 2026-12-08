import holidays2026 from "@config/holidays/2026.json";
import holidays2027 from "@config/holidays/2027.json";
import funRates from "@config/rates/fun.json";
import laborRates from "@config/rates/labor.json";
import livingRates from "@config/rates/living.json";
import taxRates from "@config/rates/tax.json";
import suneungSchedule from "@config/schedules/suneung.json";
import type { CapitalGainsTaxRates } from "@/lib/calculators/capital-gains-tax";
import type { CarTaxRates } from "@/lib/calculators/car-tax";
import type { CityGasRates } from "@/lib/calculators/city-gas-bill";
import type { ComprehensiveRealEstateTaxRates } from "@/lib/calculators/comprehensive-real-estate-tax";
import type { DsrRates } from "@/lib/calculators/dsr";
import type { EarnedIncomeSimplifiedTableParams } from "@/lib/calculators/earned-income-simplified-tax";
import type { GiftTaxRates } from "@/lib/calculators/gift-tax";
import type { InterimIncomeTaxRates } from "@/lib/calculators/interim-income-tax";
import type { RegionalHealthInsuranceRates } from "@/lib/calculators/regional-health-insurance";
import type { SuneungExam } from "@/lib/calculators/suneung-d-day";
import type { YearEndSettlementParams } from "@/lib/calculators/year-end-tax-settlement";

type RatedValue<T> = T & { source: string; verified: boolean; note?: string };

type LaborYear = {
  minimumWage: RatedValue<{ hourly: number }>;
  overtimePremium: RatedValue<{
    extendedNightHolidayRate: number;
    holidayExcess8hRate: number;
  }>;
  socialInsurance: {
    monthlyHoursExemptionThreshold: number;
    note: string;
    nationalPension: RatedValue<{
      employeeRate: number;
      monthlyIncomeFloor: number;
      monthlyIncomeCeiling: number;
    }>;
    healthInsurance: RatedValue<{
      employeeRate: number;
      longTermCareRateOfHealthPremium: number;
    }>;
    employmentInsurance: RatedValue<{ employeeRate: number }>;
  };
  incomeTaxWithholding: RatedValue<{
    singleHouseholdZeroTaxMonthlyThreshold: number;
    localIncomeTaxRateOfIncomeTax: number;
  }>;
  unemploymentBenefit: RatedValue<{
    rate: number;
    dailyCap: number;
    dailyFloorFormula: { minWageRatio: number; hoursPerDay: number };
    paymentDaysTable: {
      insuredYearsLessThan: number | null;
      under50Days: number;
      over50Days: number;
    }[];
  }>;
  parentalLeavePay: RatedValue<{
    tiers: { maxMonth: number; rate: number; cap: number }[];
    floor: number;
  }>;
  // 보험료율·장기요양 비율은 socialInsurance.healthInsurance 값을 쓰므로 여기엔 없다.
  regionalHealthInsurance: RatedValue<
    Omit<RegionalHealthInsuranceRates, "premiumRate" | "longTermCareRateOfHealthPremium">
  >;
};

type IndustryExpenseRate = {
  code: string;
  name: string;
  simplifiedRate: number;
  standardRate: number;
  sourceYear: number;
  verified: boolean;
};

type TaxYear = {
  withholdingTax: RatedValue<{
    businessIncomeRate: number;
    localIncomeTaxRateOfIncomeTax: number;
  }>;
  vat: RatedValue<{ rate: number }>;
  comprehensiveIncomeTax: RatedValue<{
    brackets: { upTo: number | null; rate: number; deduction: number }[];
    basicPersonalDeduction: number;
    simplifiedRateThreshold: number;
  }>;
  expenseRatesByIndustry: IndustryExpenseRate[];
  expenseRatesNote: string;
  customsDuty: RatedValue<{
    generalLimitUsd: number;
    usOriginLimitUsd: number;
    vatRate: number;
  }>;
  earnedIncomeSimplifiedTable: RatedValue<EarnedIncomeSimplifiedTableParams>;
  interimIncomeTax: RatedValue<InterimIncomeTaxRates>;
  giftTax: RatedValue<GiftTaxRates>;
  capitalGainsTax: RatedValue<CapitalGainsTaxRates>;
  comprehensiveRealEstateTax: RatedValue<ComprehensiveRealEstateTaxRates>;
  yearEndTaxSettlement: RatedValue<YearEndSettlementParams>;
};

type ElectricityTier = { upTo: number | null; basicFee: number; unitPrice: number };

type FeeBracket = { upTo: number | null; rate: number; cap: number | null };

type LivingYear = {
  electricityBill: RatedValue<{
    general: { tiers: ElectricityTier[] };
    summer: { tiers: ElectricityTier[] };
    summerMonths: number[];
    vatRate: number;
    fundRate: number;
  }>;
  realEstateAgentFee: RatedValue<{
    sale: { brackets: FeeBracket[] };
    lease: { brackets: FeeBracket[] };
  }>;
  movingCostEstimate: RatedValue<{
    pricePerPyeong: { general: number; semiPacked: number; fullPacked: number };
    minimumCost: { general: number; semiPacked: number; fullPacked: number };
    ladderTruckFeePerLocation: number;
    rangeLowerMultiplier: number;
    rangeUpperMultiplier: number;
  }>;
  acquisitionTax: RatedValue<{
    baseRate: {
      upTo6eok: number;
      linearBandFrom6To9eok: { coefficientPercentPerEok: number; constantPercent: number };
      over9eok: number;
    };
    multiHouseSurchargeRate: {
      regulatedArea: { second: number; thirdPlus: number };
      nonRegulatedArea: { third: number; fourthPlus: number };
      corporation: number;
    };
    firstTimeBuyerRelief: {
      priceLimit: number;
      generalCap: number;
      smallLowPriceCap: number;
      smallAreaLimitM2: number;
      smallPriceLimitMetro: number;
      smallPriceLimitNonMetro: number;
    };
    localEducationTaxRateOfBase: number;
    ruralSpecialTaxRate: number;
    ruralSpecialTaxAreaThresholdM2: number;
  }>;
  carTax: RatedValue<CarTaxRates>;
  cityGasBill: RatedValue<CityGasRates>;
  dsr: RatedValue<DsrRates>;
};

type FunRates = {
  lottoFrequency: {
    asOfDrawNo: number;
    asOfDrawDate: string;
    totalDraws: number;
    mainNumberFrequency: RatedValue<{ value: Record<string, number> }>;
    bonusNumberFrequency: RatedValue<{ value: Record<string, number> }>;
  };
};

const labor: Record<string, LaborYear> = laborRates;
const tax: Record<string, TaxYear> = taxRates;
const living: Record<string, LivingYear> = livingRates;
const fun: FunRates = funRates;

// 이 사이트는 정적 내보내기(output: "export")라 요율 연도도 **빌드 시점**에 고정된다.
// 기본 연도는 빌드 시각의 한국 시간(KST) 기준 연도이며, 1월 1일 0시(KST)에 재배포되도록
// .github/workflows/deploy.yml에 schedule 트리거를 둬서 해가 바뀌면 자동으로 새 연도 값이 반영된다.
// RATE_YEAR 환경변수(예: RATE_YEAR=2027 npm run build)로 연도를 강제할 수 있다 — 새해 값을
// 미리 빌드해 확인하거나, 예약 재배포가 실패했을 때 수동으로 배포하는 용도.
export function currentRateYear(now: Date = new Date()): string {
  const override = process.env.RATE_YEAR;
  if (override && /^\d{4}$/.test(override)) {
    return override;
  }
  const KST_OFFSET_MS = 9 * 60 * 60 * 1000;
  return String(new Date(now.getTime() + KST_OFFSET_MS).getUTCFullYear());
}

// 요청 연도의 데이터가 있으면 그대로, 없으면 그 이전 연도 중 가장 최근 데이터를 쓴다.
// 세금·생활 요율처럼 "올해 바뀐 게 없는" 도메인은 같은 값을 새 연도 키로 복사하지 않고
// 직전 연도 데이터를 그대로 이어서 쓰기 위함(복사본이 생기면 출처·검증 상태가 흐려짐).
// 요청 연도보다 이른 데이터가 하나도 없으면 오류.
export function resolveRateYear<T>(table: Record<string, T>, year: string, file: string) {
  const candidates = Object.keys(table)
    .filter((key) => Number(key) <= Number(year))
    .sort((a, b) => Number(b) - Number(a));
  const resolved = candidates[0];
  if (resolved === undefined) {
    throw new Error(`${file}에 ${year}년 이전 데이터가 없습니다.`);
  }
  return { year: resolved, data: table[resolved] };
}

function getLaborYear(year: string) {
  return resolveRateYear(labor, year, "config/rates/labor.json").data;
}

/**
 * tax.json에서 실제로 쓰이는 데이터의 연도. 새해 데이터가 아직 없으면 직전 연도로 대체되므로
 * "몇 년 귀속 기준"을 화면에 표시할 때는 currentRateYear()가 아니라 이 값을 써야 한다.
 */
export function getTaxDataYear(year: string = currentRateYear()) {
  return resolveRateYear(tax, year, "config/rates/tax.json").year;
}

function getTaxYear(year: string) {
  return resolveRateYear(tax, year, "config/rates/tax.json").data;
}

function getLivingYear(year: string) {
  return resolveRateYear(living, year, "config/rates/living.json").data;
}

export function getMinimumWage(year: string = currentRateYear()) {
  return getLaborYear(year).minimumWage;
}

export function getOvertimePremium(year: string = currentRateYear()) {
  return getLaborYear(year).overtimePremium;
}

export function getSocialInsurance(year: string = currentRateYear()) {
  return getLaborYear(year).socialInsurance;
}

export function getIncomeTaxWithholding(year: string = currentRateYear()) {
  return getLaborYear(year).incomeTaxWithholding;
}

export function getUnemploymentBenefit(year: string = currentRateYear()) {
  return getLaborYear(year).unemploymentBenefit;
}

export function getParentalLeavePay(year: string = currentRateYear()) {
  return getLaborYear(year).parentalLeavePay;
}

export function getWithholdingTax(year: string = currentRateYear()) {
  return getTaxYear(year).withholdingTax;
}

export function getVat(year: string = currentRateYear()) {
  return getTaxYear(year).vat;
}

export function getComprehensiveIncomeTax(year: string = currentRateYear()) {
  return getTaxYear(year).comprehensiveIncomeTax;
}

export function getExpenseRatesByIndustry(year: string = currentRateYear()) {
  return getTaxYear(year).expenseRatesByIndustry;
}

export function getCustomsDuty(year: string = currentRateYear()) {
  return getTaxYear(year).customsDuty;
}

export function getEarnedIncomeSimplifiedTable(year: string = currentRateYear()) {
  return getTaxYear(year).earnedIncomeSimplifiedTable;
}

export function getInterimIncomeTaxRates(year: string = currentRateYear()) {
  return getTaxYear(year).interimIncomeTax;
}

export function getGiftTaxRates(year: string = currentRateYear()) {
  return getTaxYear(year).giftTax;
}

export function getCapitalGainsTaxRates(year: string = currentRateYear()) {
  return getTaxYear(year).capitalGainsTax;
}

export function getComprehensiveRealEstateTaxRates(year: string = currentRateYear()) {
  return getTaxYear(year).comprehensiveRealEstateTax;
}

export function getYearEndTaxSettlementRates(year: string = currentRateYear()) {
  return getTaxYear(year).yearEndTaxSettlement;
}

/** 지역가입자 건보료: 보험료율(근로자 부담률×2)·장기요양 비율은 직장가입자 요율과 같은 값을 합쳐 돌려준다. */
export function getRegionalHealthInsuranceRates(year: string = currentRateYear()) {
  const labor = getLaborYear(year);
  const hi = labor.socialInsurance.healthInsurance;
  return {
    ...labor.regionalHealthInsurance,
    premiumRate: Math.round(hi.employeeRate * 2 * 1e6) / 1e6,
    longTermCareRateOfHealthPremium: hi.longTermCareRateOfHealthPremium,
  };
}

export function getCarTaxRates(year: string = currentRateYear()) {
  return getLivingYear(year).carTax;
}

export function getCityGasBillRates(year: string = currentRateYear()) {
  return getLivingYear(year).cityGasBill;
}

export function getDsrRates(year: string = currentRateYear()) {
  return getLivingYear(year).dsr;
}

export function getElectricityBillRates(year: string = currentRateYear()) {
  return getLivingYear(year).electricityBill;
}

export function getRealEstateAgentFeeRates(year: string = currentRateYear()) {
  return getLivingYear(year).realEstateAgentFee;
}

export function getMovingCostEstimateRates(year: string = currentRateYear()) {
  return getLivingYear(year).movingCostEstimate;
}

export function getAcquisitionTaxRates(year: string = currentRateYear()) {
  return getLivingYear(year).acquisitionTax;
}

type HolidayYear = {
  year: number;
  holidays: { date: string; name: string }[];
  source: string;
  verified: boolean;
  note: string;
};

const holidaysByYear: Record<string, HolidayYear> = {
  "2026": holidays2026,
  "2027": holidays2027,
};

// 공휴일은 연도별로 완전히 달라서 요율처럼 직전 연도로 대체하지 않는다.
export function getHolidays(year: string = currentRateYear()) {
  const entry = holidaysByYear[year];
  if (!entry) {
    throw new Error(`config/holidays/${year}.json이 없습니다.`);
  }
  return entry;
}

// 근무일수 계산기는 기간이 해를 넘길 수 있어 보유한 모든 연도의 공휴일을 합쳐서 쓴다.
export function getAllHolidays() {
  const years = Object.values(holidaysByYear).sort((a, b) => a.year - b.year);
  return {
    years: years.map((y) => y.year),
    holidays: years.flatMap((y) => y.holidays),
  };
}

export function getLottoFrequency() {
  return fun.lottoFrequency;
}

type SuneungSchedule = { exams: SuneungExam[]; source: string; verified: boolean; note: string };

export function getSuneungSchedule(): SuneungSchedule {
  return suneungSchedule;
}
