import { describe, expect, it } from "vitest";
import table from "./__fixtures__/earned-income-simplified-table-2026.json";
import { calculateSimplifiedIncomeTax } from "./earned-income-simplified-tax";
import { getComprehensiveIncomeTax, getEarnedIncomeSimplifiedTable } from "@/lib/rates";

const params = getEarnedIncomeSimplifiedTable("2026");
const brackets = getComprehensiveIncomeTax("2026").brackets;
const rows = table.rows as [number, number, number[]][];

const tax = (monthlyTaxablePay: number, familyCount: number, childrenAged8to20 = 0) =>
  calculateSimplifiedIncomeTax({ monthlyTaxablePay, familyCount, childrenAged8to20 }, params, brackets);

describe("간이세액표 전체 대조 (별표2 2026.2.27 개정, 646구간 × 가족 1~11명)", () => {
  it("7,106칸 중 오차가 10원을 넘는 칸이 없고, 7,099칸 이상이 정확히 일치한다", () => {
    let total = 0;
    let exact = 0;
    const offBy = new Set<number>();
    for (const [lo, , values] of rows) {
      for (let family = 1; family <= 11; family++) {
        // 구간 하한(=표에서 "이상"인 값)을 입력해도 같은 구간으로 계산돼야 한다
        const got = tax(lo * 1000, family);
        const expected = values[family - 1];
        total += 1;
        if (got === expected) exact += 1;
        else offBy.add(Math.abs(got - expected));
      }
    }
    expect(total).toBe(7106);
    expect([...offBy].every((d) => d <= 10)).toBe(true);
    // 2026-12-08 대조 결과: 7,099칸 정확히 일치(나머지 7칸은 저소득 구간 10원 차이)
    expect(exact).toBeGreaterThanOrEqual(7099);
  });

  it("구간 상한 직전 값도 같은 구간 세액이다", () => {
    // 3,000~3,020천원 구간: 가족 1명 74,350원
    expect(tax(3_019_999, 1)).toBe(74350);
    expect(tax(3_000_000, 1)).toBe(74350);
  });
});

describe("표 범위 밖과 특례", () => {
  it("월 770천원 미만은 0원", () => {
    expect(tax(500_000, 1)).toBe(0);
  });

  it("월 10,000천원은 별표 원문 값", () => {
    expect(tax(10_000_000, 1)).toBe(1507400);
    expect(tax(10_000_000, 11)).toBe(960840);
  });

  it("월 10,000천원 초과 14,000천원 이하: 1만원 세액 + 초과분×98%×35% + 25,000원", () => {
    // 12,000천원, 가족 1명: 1,507,400 + 2,000,000×0.98×0.35 + 25,000 = 2,218,400
    expect(tax(12_000_000, 1)).toBe(2218400);
  });

  it("월 45,000천원 초과: 1만원 세액 + 13,394,600원 + 45,000천원 초과분×42%", () => {
    // 50,000천원, 가족 2명: 1,431,570 + 13,394,600 + 5,000,000×0.42 = 16,926,170
    expect(tax(50_000_000, 2)).toBe(16926170);
  });

  it("8~20세 자녀 차감: 1명 20,830원, 2명 45,830원, 3명부터 1명당 33,330원 추가", () => {
    const base = tax(5_000_000, 4); // 5,000~5,020천원 구간 가족 4명 = 219,100
    expect(base).toBe(219100);
    expect(tax(5_000_000, 4, 1)).toBe(219100 - 20830);
    expect(tax(5_000_000, 4, 2)).toBe(219100 - 45830);
    expect(tax(5_000_000, 5, 3)).toBe(200350 - (45830 + 33330));
  });

  it("자녀 차감 후 음수면 0원", () => {
    expect(tax(2_000_000, 3, 2)).toBe(0); // 6,600 - 45,830 < 0
  });

  it("가족 11명 초과: 11명 세액 - (10명 - 11명) × 초과 인원", () => {
    // 5,000천원 구간: 10명 106,600 / 11명 87,850 → 12명 = 87,850 - 18,750 = 69,100
    expect(tax(5_000_000, 12)).toBe(69100);
  });
});
