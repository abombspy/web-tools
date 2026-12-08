import { describe, expect, it } from "vitest";
import { getCityGasBillRates } from "@/lib/rates";
import { calculateCityGasBill } from "./city-gas-bill";

const rates = getCityGasBillRates("2026");

describe("calculateCityGasBill", () => {
  it("㎥ 입력: 50㎥ × 42.7MJ = 2,135MJ", () => {
    const r = calculateCityGasBill(
      { unit: "m3", amount: 50, heatFactor: 42.7, unitPricePerMJ: rates.unitPricePerMJ, basicFee: rates.basicFee },
      rates,
    );
    expect(r.usageMJ).toBe(2135);
    expect(r.usageCharge).toBe(48_094);
    expect(r.supplyAmount).toBe(49_344);
    expect(r.vat).toBe(4_934);
    expect(r.total).toBe(54_270);
  });

  it("MJ 직접 입력", () => {
    const r = calculateCityGasBill({ unit: "mj", amount: 1000, heatFactor: 0, unitPricePerMJ: 20, basicFee: 1000 }, rates);
    expect(r.total).toBe(23_100);
  });

  it("사용량 0이면 기본요금 + 부가세", () => {
    const r = calculateCityGasBill({ unit: "m3", amount: 0, heatFactor: 42.7, unitPricePerMJ: 22.5268, basicFee: 1250 }, rates);
    expect(r.total).toBe(1370);
  });
});
