// 세금 계산기들이 공통으로 쓰는 작은 헬퍼.

/**
 * 10원 미만 절사(국고금관리법·지방세 등 대부분의 세액·보험료 절사 규칙).
 * 부동소수점 오차(예: 0.15×x가 ...9.9999로 계산되는 경우)로 10원이 덜 나오지 않도록 미세 보정값을 더한다.
 */
export const floor10 = (v: number) => Math.floor(v / 10 + 1e-9) * 10;

/** "누진공제" 방식 세율표: 과세표준 × 세율 − 누진공제액 */
export type DeductionBracket = { upTo: number | null; rate: number; deduction: number };

export function bracketTax(base: number, brackets: DeductionBracket[]): number {
  if (base <= 0) return 0;
  const bracket = brackets.find((b) => b.upTo === null || base <= b.upTo) ?? brackets[brackets.length - 1];
  return base * bracket.rate - bracket.deduction;
}

/** "구간별 한계세율" 방식 세율표: 각 구간에 해당하는 금액에 그 구간 세율을 곱해 합산 */
export type MarginalBracket = { upTo: number | null; rate: number };

export function progressiveTax(base: number, brackets: MarginalBracket[]): number {
  let tax = 0;
  let lower = 0;
  for (const b of brackets) {
    if (base <= lower) break;
    const upper = b.upTo ?? Infinity;
    tax += (Math.min(base, upper) - lower) * b.rate;
    lower = upper;
  }
  return tax;
}

/** 같은 날짜 기준 만 연수(예: 2020-03-01 → 2023-03-01 = 3년, 2023-02-28 = 2년). 날짜 문자열은 YYYY-MM-DD. */
export function fullYears(from: string, to: string): number {
  const [fy, fm, fd] = from.split("-").map(Number);
  const [ty, tm, td] = to.split("-").map(Number);
  let years = ty - fy;
  if (tm < fm || (tm === fm && td < fd)) years -= 1;
  return Math.max(0, years);
}

export function isValidDateString(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(s);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}
