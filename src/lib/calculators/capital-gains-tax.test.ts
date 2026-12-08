import { describe, expect, it } from "vitest";
import { getCapitalGainsTaxRates } from "@/lib/rates";
import { calculateCapitalGainsTax, type CapitalGainsTaxInput } from "./capital-gains-tax";

const rates = getCapitalGainsTaxRates("2026");
const base: CapitalGainsTaxInput = {
  salePrice: 1_500_000_000,
  acquisitionPrice: 500_000_000,
  expenses: 0,
  acquisitionDate: "2015-01-01",
  saleDate: "2026-06-01",
  residenceYears: 10,
  houseCount: 1,
  acquiredInRegulatedArea: false,
  saleInRegulatedArea: false,
  applyBasicDeduction: true,
};

describe("calculateCapitalGainsTax", () => {
  it("1세대1주택 12억 이하는 비과세", () => {
    const r = calculateCapitalGainsTax({ ...base, salePrice: 1_000_000_000 }, rates);
    expect(r.isFullyExempt).toBe(true);
    expect(r.exemptReason).toBe("oneHouse");
    expect(r.total).toBe(0);
  });

  it("1세대1주택 고가주택: 12억 초과분만 과세 + 장특공 80%", () => {
    const r = calculateCapitalGainsTax(base, rates);
    expect(r.holdingYears).toBe(11);
    expect(r.taxableGain).toBe(200_000_000); // 10억 × 3억/15억
    expect(r.longTermDeductionRate).toBe(0.8);
    expect(r.taxBase).toBe(37_500_000);
    expect(r.incomeTax).toBe(4_365_000);
    expect(r.localIncomeTax).toBe(436_500);
    expect(r.total).toBe(4_801_500);
  });

  it("거주 2년 미만 1주택은 장특공 표1(연 2%)", () => {
    const r = calculateCapitalGainsTax({ ...base, residenceYears: 0 }, rates);
    expect(r.longTermDeductionRate).toBe(0.22);
  });

  it("조정대상지역 2주택: 2026-05-10 이후 양도분 중과(+20%p, 장특공 배제)", () => {
    const r = calculateCapitalGainsTax(
      { ...base, salePrice: 800_000_000, acquisitionDate: "2020-01-01", houseCount: 2, saleInRegulatedArea: true },
      rates,
    );
    expect(r.isSurcharged).toBe(true);
    expect(r.longTermDeduction).toBe(0);
    expect(r.taxBase).toBe(297_500_000);
    expect(r.incomeTax).toBe(152_610_000);
  });

  it("중과 유예 기간(2026-05-09 이전) 양도는 일반과세", () => {
    const r = calculateCapitalGainsTax(
      { ...base, salePrice: 800_000_000, acquisitionDate: "2020-01-01", saleDate: "2026-05-01", houseCount: 2, saleInRegulatedArea: true },
      rates,
    );
    expect(r.isSurcharged).toBe(false);
    expect(r.longTermDeductionRate).toBe(0.12);
    expect(r.incomeTax).toBe(79_430_000);
  });

  it("보유 1년 미만 70%", () => {
    const r = calculateCapitalGainsTax(
      { ...base, salePrice: 600_000_000, acquisitionDate: "2026-01-01", residenceYears: 0 },
      rates,
    );
    expect(r.oneHouseEligible).toBe(false);
    expect(r.appliedRateLabel).toBe("shortUnder1");
    expect(r.incomeTax).toBe(68_250_000);
  });

  it("취득 당시 조정대상지역이면 2년 거주해야 비과세", () => {
    const r = calculateCapitalGainsTax(
      { ...base, salePrice: 1_000_000_000, residenceYears: 1, acquiredInRegulatedArea: true },
      rates,
    );
    expect(r.oneHouseEligible).toBe(false);
    expect(r.total).toBeGreaterThan(0);
  });

  it("양도차손이면 세금 없음", () => {
    const r = calculateCapitalGainsTax({ ...base, salePrice: 400_000_000, houseCount: 2 }, rates);
    expect(r.exemptReason).toBe("noGain");
  });
});
