// 주택용 도시가스요금 계산기. 요금 = 기본요금 + 사용열량(MJ) × MJ당 단가, 부가세 10% 별도.
// 사용열량(MJ) = 사용량(㎥) × 열량환산계수(MJ/㎥, 보정계수 × 단위열량 — 매달 청구서에 표기).
// 단가는 지역 도시가스사마다 다르다(기본값은 config/rates/living.json의 서울 기준).
import { floor10 } from "./tax-utils";

export type CityGasRates = {
  unitPricePerMJ: number;
  basicFee: number;
  vatRate: number;
  defaultHeatFactor: number;
};

export type CityGasInput = {
  /** "m3"이면 amount를 ㎥로, "mj"이면 MJ로 본다 */
  unit: "m3" | "mj";
  amount: number;
  heatFactor: number;
  unitPricePerMJ: number;
  basicFee: number;
};

export type CityGasResult = {
  usageMJ: number;
  usageCharge: number;
  basicFee: number;
  supplyAmount: number;
  vat: number;
  total: number;
};

export function calculateCityGasBill(input: CityGasInput, rates: Pick<CityGasRates, "vatRate">): CityGasResult {
  const usageMJ = input.unit === "mj" ? input.amount : input.amount * input.heatFactor;
  const usageCharge = Math.floor(usageMJ * input.unitPricePerMJ);
  const supplyAmount = usageCharge + input.basicFee;
  const vat = Math.floor(supplyAmount * rates.vatRate);
  return {
    usageMJ: Math.round(usageMJ * 100) / 100,
    usageCharge,
    basicFee: input.basicFee,
    supplyAmount,
    vat,
    total: floor10(supplyAmount + vat),
  };
}
