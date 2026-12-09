"use client";

import { useState } from "react";
import { CalcBox, CheckboxField, ErrorList, FieldGrid, NumberField, ResultArea, SelectField } from "@/components/calc/Fields";
import {
  MAX_LENGTH,
  MIN_LENGTH,
  generatePassword,
  passwordEntropyBits,
  strengthOf,
  validatePasswordOptions,
  type CharsetKey,
  type PasswordOptions,
  type Strength,
} from "@/lib/calculators/password-generator";

const T = {
  ko: {
    length: `길이 (${MIN_LENGTH}~${MAX_LENGTH}자)`,
    count: "한 번에 만들 개수",
    sets: { lower: "소문자 (a-z)", upper: "대문자 (A-Z)", digits: "숫자 (0-9)", symbols: "특수문자 (!@#$ 등)" } satisfies Record<CharsetKey, string>,
    ambiguous: "헷갈리는 글자 빼기 (0·O·o, 1·l·I·|)",
    generate: "비밀번호 만들기",
    regenerate: "다시 만들기",
    copy: "복사",
    copied: "복사됨",
    errLength: `길이는 ${MIN_LENGTH}~${MAX_LENGTH} 사이 정수로 입력해 주세요.`,
    errSet: "문자 종류를 하나 이상 골라 주세요.",
    strength: { weak: "약함", fair: "보통", strong: "강함", veryStrong: "매우 강함" } satisfies Record<Strength, string>,
    entropy: (bits: number, s: string) => `강도: ${s} (약 ${bits}비트)`,
    privacy: "비밀번호는 이 브라우저 안에서만 만들어지고 어디에도 저장·전송되지 않습니다.",
  },
  en: {
    length: `Length (${MIN_LENGTH}–${MAX_LENGTH})`,
    count: "How many to generate",
    sets: { lower: "Lowercase (a-z)", upper: "Uppercase (A-Z)", digits: "Digits (0-9)", symbols: "Symbols (!@#$ etc.)" } satisfies Record<CharsetKey, string>,
    ambiguous: "Exclude look-alike characters (0·O·o, 1·l·I·|)",
    generate: "Generate passwords",
    regenerate: "Regenerate",
    copy: "Copy",
    copied: "Copied",
    errLength: `Length must be a whole number from ${MIN_LENGTH} to ${MAX_LENGTH}.`,
    errSet: "Select at least one character type.",
    strength: { weak: "Weak", fair: "Fair", strong: "Strong", veryStrong: "Very strong" } satisfies Record<Strength, string>,
    entropy: (bits: number, s: string) => `Strength: ${s} (about ${bits} bits)`,
    privacy: "Passwords are created only in this browser and are never stored or sent anywhere.",
  },
};

const STRENGTH_COLOR: Record<Strength, string> = {
  weak: "bg-red-400",
  fair: "bg-amber-400",
  strong: "bg-lime-500",
  veryStrong: "bg-emerald-500",
};
const STRENGTH_WIDTH: Record<Strength, string> = { weak: "w-1/4", fair: "w-2/4", strong: "w-3/4", veryStrong: "w-full" };

export default function Calculator({ locale = "ko" }: { locale?: "ko" | "en" }) {
  const t = T[locale];
  const [length, setLength] = useState("16");
  const [count, setCount] = useState<"1" | "5">("5");
  const [sets, setSets] = useState<Record<CharsetKey, boolean>>({ lower: true, upper: true, digits: true, symbols: true });
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(false);
  const [passwords, setPasswords] = useState<string[]>([]);
  const [copied, setCopied] = useState<number | null>(null);

  const options: PasswordOptions = { length: Number(length), sets, excludeAmbiguous };
  const error = validatePasswordOptions(options);
  const errors = error === "length" ? [t.errLength] : error === "noSet" ? [t.errSet] : [];

  // 옵션이 바뀌면 이미 보이는 비밀번호도 새 옵션으로 다시 만든다(옛 옵션 결과가 남지 않게).
  const regenerate = (next: PasswordOptions, n = Number(count)) => {
    setCopied(null);
    setPasswords(validatePasswordOptions(next) ? [] : Array.from({ length: n }, () => generatePassword(next)));
  };
  const update = (patch: Partial<PasswordOptions>) => {
    if (passwords.length > 0) regenerate({ ...options, ...patch });
  };

  const copy = async (pw: string, i: number) => {
    try {
      await navigator.clipboard.writeText(pw);
      setCopied(i);
    } catch {
      setCopied(null);
    }
  };

  const bits = error ? 0 : passwordEntropyBits(options);
  const strength = strengthOf(bits);

  return (
    <CalcBox accent="violet">
      <FieldGrid>
        <NumberField
          accent="violet"
          label={t.length}
          value={length}
          onChange={(v) => {
            setLength(v);
            update({ length: Number(v) });
          }}
        />
        <SelectField
          accent="violet"
          label={t.count}
          value={count}
          onChange={(v) => {
            setCount(v);
            if (passwords.length > 0) regenerate(options, Number(v));
          }}
          options={[
            { value: "1", label: "1" },
            { value: "5", label: "5" },
          ]}
        />
        {(Object.keys(t.sets) as CharsetKey[]).map((k) => (
          <CheckboxField
            key={k}
            label={t.sets[k]}
            checked={sets[k]}
            onChange={(v) => {
              const next = { ...sets, [k]: v };
              setSets(next);
              update({ sets: next });
            }}
          />
        ))}
        <CheckboxField
          label={t.ambiguous}
          checked={excludeAmbiguous}
          onChange={(v) => {
            setExcludeAmbiguous(v);
            update({ excludeAmbiguous: v });
          }}
        />
      </FieldGrid>
      <ErrorList errors={errors} />
      {!error && (
        <div className="mt-4 space-y-1">
          <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-white/10">
            <div className={`h-full ${STRENGTH_WIDTH[strength]} ${STRENGTH_COLOR[strength]}`} />
          </div>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">{t.entropy(bits, t.strength[strength])}</p>
        </div>
      )}
      <div className="mt-4 flex justify-center">
        <button
          type="button"
          disabled={Boolean(error)}
          onClick={() => regenerate(options)}
          className="rounded-full bg-violet-500 px-6 py-2 text-sm font-bold text-white hover:bg-violet-600 disabled:opacity-40"
        >
          {passwords.length > 0 ? t.regenerate : t.generate}
        </button>
      </div>
      {passwords.length > 0 && (
        <ResultArea accent="violet">
          <ul className="space-y-2">
            {passwords.map((pw, i) => (
              <li key={`${i}-${pw}`} className="flex items-center gap-2">
                <code className="flex-1 break-all rounded-xl bg-zinc-50 px-3 py-2 font-mono text-sm dark:bg-white/5">{pw}</code>
                <button
                  type="button"
                  onClick={() => copy(pw, i)}
                  className="shrink-0 rounded-full border-2 border-violet-200 px-3 py-1 text-xs font-medium text-violet-700 hover:bg-violet-50 dark:border-white/20 dark:text-violet-300"
                >
                  {copied === i ? t.copied : t.copy}
                </button>
              </li>
            ))}
          </ul>
          <p className="text-xs text-zinc-500">{t.privacy}</p>
        </ResultArea>
      )}
    </CalcBox>
  );
}
