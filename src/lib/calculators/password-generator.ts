// 비밀번호 생성기. 난수는 secure-random.ts(crypto.getRandomValues + 거부 샘플링)를 쓰므로
// 브라우저 밖으로 비밀번호가 나가지 않고, 문자 하나하나가 후보 문자 집합에서 균등하게 뽑힌다.
//
// - 선택한 문자 종류(소문자·대문자·숫자·특수문자)마다 최소 1글자를 보장한다(사이트 가입 규칙 대응).
//   보장할 글자를 먼저 뽑고 나머지를 전체 집합에서 뽑은 뒤, 위치를 Fisher–Yates로 섞는다.
// - 강도는 "길이 × log2(후보 문자 수)" 엔트로피(비트)로 표시한다. 사람이 만든 비밀번호와 달리
//   완전한 무작위라 이 값이 실제 추측 난이도와 같다.
import { cryptoFill, secureRandomInt, type RandomFill } from "./secure-random";

export const CHARSETS = {
  lower: "abcdefghijklmnopqrstuvwxyz",
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  digits: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.?/~",
} as const;

/** 서로 헷갈리기 쉬운 글자(0/O/o, 1/l/I/|) */
export const AMBIGUOUS = "0Oo1lI|";

export type CharsetKey = keyof typeof CHARSETS;

export type PasswordOptions = {
  length: number;
  sets: Record<CharsetKey, boolean>;
  excludeAmbiguous: boolean;
};

export const MIN_LENGTH = 4;
export const MAX_LENGTH = 64;

export type Strength = "weak" | "fair" | "strong" | "veryStrong";

function activeSets(options: PasswordOptions): string[] {
  return (Object.keys(CHARSETS) as CharsetKey[])
    .filter((k) => options.sets[k])
    .map((k) =>
      options.excludeAmbiguous ? [...CHARSETS[k]].filter((c) => !AMBIGUOUS.includes(c)).join("") : CHARSETS[k],
    );
}

export function validatePasswordOptions(options: PasswordOptions): "length" | "noSet" | null {
  if (!Number.isInteger(options.length) || options.length < MIN_LENGTH || options.length > MAX_LENGTH) return "length";
  if (activeSets(options).length === 0) return "noSet";
  return null;
}

export function generatePassword(options: PasswordOptions, fill: RandomFill = cryptoFill): string {
  const error = validatePasswordOptions(options);
  if (error) throw new Error(`invalid password options: ${error}`);
  const sets = activeSets(options);
  const pool = sets.join("");
  const chars = sets.map((set) => set[secureRandomInt(set.length, fill)]);
  while (chars.length < options.length) chars.push(pool[secureRandomInt(pool.length, fill)]);
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = secureRandomInt(i + 1, fill);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}

export function passwordEntropyBits(options: PasswordOptions): number {
  const poolSize = activeSets(options).join("").length;
  return poolSize === 0 ? 0 : Math.round(options.length * Math.log2(poolSize));
}

export function strengthOf(bits: number): Strength {
  if (bits < 40) return "weak";
  if (bits < 60) return "fair";
  if (bits < 100) return "strong";
  return "veryStrong";
}
