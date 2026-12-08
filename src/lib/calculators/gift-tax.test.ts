import { describe, expect, it } from "vitest";
import { getGiftTaxRates } from "@/lib/rates";
import { calculateGiftTax, type GiftTaxInput } from "./gift-tax";

const rates = getGiftTaxRates("2026");
const base: GiftTaxInput = {
  amount: 100_000_000,
  relation: "parentToAdultChild",
  priorGifts: 0,
  priorTaxPaid: null,
  marriageBirthDeduction: 0,
  generationSkipping: false,
  fileOnTime: true,
};

describe("calculateGiftTax", () => {
  it("부모 → 성년 자녀 1억: 과세표준 5천만, 500만 − 신고공제 3%", () => {
    const r = calculateGiftTax(base, rates);
    expect(r).toMatchObject({ deduction: 50_000_000, taxBase: 50_000_000, computedTax: 5_000_000, filingCredit: 150_000, payable: 4_850_000 });
  });

  it("배우자 7억: 6억 공제 후 1억 × 10%", () => {
    expect(calculateGiftTax({ ...base, amount: 700_000_000, relation: "spouse" }, rates).payable).toBe(9_700_000);
  });

  it("누진공제: 과세표준 3억 = 3억×20% − 1천만", () => {
    const r = calculateGiftTax({ ...base, amount: 350_000_000 }, rates);
    expect(r.computedTax).toBe(50_000_000);
  });

  it("혼인·출산 공제 1억 추가", () => {
    const r = calculateGiftTax({ ...base, amount: 150_000_000, marriageBirthDeduction: 100_000_000 }, rates);
    expect(r.taxBase).toBe(0);
    expect(r.payable).toBe(0);
  });

  it("세대생략 할증 30%", () => {
    const r = calculateGiftTax({ ...base, generationSkipping: true }, rates);
    expect(r.surcharge).toBe(1_500_000);
    expect(r.payable).toBe(6_305_000);
  });

  it("10년 내 이전 증여 합산(공제는 한 번만)", () => {
    const r = calculateGiftTax({ ...base, priorGifts: 50_000_000 }, rates);
    expect(r.taxBase).toBe(100_000_000);
    expect(r.computedTax).toBe(10_000_000);
    expect(r.priorTaxCredit).toBe(0);
    expect(r.payable).toBe(9_700_000);
  });

  it("이전에 낸 세금은 납부세액공제", () => {
    const r = calculateGiftTax({ ...base, amount: 100_000_000, priorGifts: 100_000_000, priorTaxPaid: 4_850_000 }, rates);
    expect(r.computedTax).toBe(20_000_000);
    expect(r.priorTaxCredit).toBe(4_850_000);
    expect(r.payable).toBe(floorTen((20_000_000 - 4_850_000) * 0.97));
  });

  it("과세표준 50만원 미만은 부과하지 않음", () => {
    const r = calculateGiftTax({ ...base, amount: 10_400_000, relation: "otherRelative" }, rates);
    expect(r.taxBase).toBe(0);
    expect(r.payable).toBe(0);
  });
});

function floorTen(v: number) {
  return Math.floor(v / 10) * 10;
}
