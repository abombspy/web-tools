import { describe, expect, it } from "vitest";
import {
  AMBIGUOUS,
  CHARSETS,
  generatePassword,
  passwordEntropyBits,
  strengthOf,
  validatePasswordOptions,
  type PasswordOptions,
} from "./password-generator";
import { secureRandomInt, type RandomFill } from "./secure-random";

const all: PasswordOptions = { length: 16, sets: { lower: true, upper: true, digits: true, symbols: true }, excludeAmbiguous: false };

describe("password-generator", () => {
  it("길이와 선택한 문자 종류를 모두 포함", () => {
    for (let i = 0; i < 200; i += 1) {
      const pw = generatePassword({ ...all, length: 4 });
      expect(pw).toHaveLength(4);
      for (const set of Object.values(CHARSETS)) expect([...pw].some((c) => set.includes(c))).toBe(true);
    }
  });

  it("선택하지 않은 종류·헷갈리는 글자는 나오지 않음", () => {
    const opts: PasswordOptions = { length: 64, sets: { lower: true, upper: true, digits: true, symbols: false }, excludeAmbiguous: true };
    for (let i = 0; i < 50; i += 1) {
      const pw = generatePassword(opts);
      expect([...pw].some((c) => CHARSETS.symbols.includes(c))).toBe(false);
      expect([...pw].some((c) => AMBIGUOUS.includes(c))).toBe(false);
    }
  });

  it("옵션 검증", () => {
    expect(validatePasswordOptions({ ...all, length: 3 })).toBe("length");
    expect(validatePasswordOptions({ ...all, length: 65 })).toBe("length");
    expect(validatePasswordOptions({ ...all, sets: { lower: false, upper: false, digits: false, symbols: false } })).toBe("noSet");
    expect(() => generatePassword({ ...all, length: 2 })).toThrow();
  });

  it("엔트로피·강도", () => {
    // 26+26+10+25 = 87자, 16글자 → 16 × log2(87) ≈ 103비트
    expect(passwordEntropyBits(all)).toBe(103);
    expect(strengthOf(103)).toBe("veryStrong");
    expect(passwordEntropyBits({ ...all, length: 8, sets: { lower: false, upper: false, digits: true, symbols: false } })).toBe(27);
    expect(strengthOf(27)).toBe("weak");
  });

  it("거부 샘플링: 편향 구간의 값은 버리고 다시 뽑는다", () => {
    const values = [0xffffffff, 7];
    const fill: RandomFill = (buf) => {
      buf[0] = values.shift() ?? 0;
    };
    expect(secureRandomInt(10, fill)).toBe(7);
  });
});
