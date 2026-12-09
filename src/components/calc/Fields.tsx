"use client";

import type { ReactNode } from "react";

// 2026-12 추가된 10개 계산기가 함께 쓰는 입력·결과 UI 조각. 기존 계산기들이 각자 반복하던
// 마크업(라벨 + 테두리 입력창, 오류 목록, 결과 줄)을 그대로 옮긴 것이라 화면 모양은 같다.
// Tailwind는 클래스명을 정적으로 스캔하므로 테마 색은 완성된 문자열 맵으로만 고른다.

export type Accent = "orange" | "rose" | "sky" | "lime" | "indigo" | "amber" | "violet";

const FOCUS: Record<Accent, string> = {
  orange: "focus:border-orange-400",
  rose: "focus:border-rose-400",
  sky: "focus:border-sky-400",
  lime: "focus:border-lime-400",
  indigo: "focus:border-indigo-400",
  amber: "focus:border-amber-400",
  violet: "focus:border-violet-400",
};

const BOX_BORDER: Record<Accent, string> = {
  orange: "border-orange-100",
  rose: "border-rose-100",
  sky: "border-sky-100",
  lime: "border-lime-100",
  indigo: "border-indigo-100",
  amber: "border-amber-100",
  violet: "border-violet-100",
};

export const ACCENT_HEX: Record<Accent, string> = {
  orange: "#f97316",
  rose: "#f43f5e",
  sky: "#0ea5e9",
  lime: "#84cc16",
  indigo: "#6366f1",
  amber: "#f59e0b",
  violet: "#8b5cf6",
};

const inputClass = (accent: Accent) =>
  `rounded-xl border-2 border-zinc-200 px-3 py-2 ${FOCUS[accent]} focus:outline-none dark:border-white/20 dark:bg-transparent`;

export function CalcBox({ accent, children }: { accent: Accent; children: ReactNode }) {
  return (
    <div
      className={`mt-8 rounded-2xl border-2 ${BOX_BORDER[accent]} bg-white p-6 shadow-sm dark:border-white/10 dark:bg-zinc-900`}
    >
      {children}
    </div>
  );
}

export function FieldGrid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{children}</div>;
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <p className="pt-2 text-sm font-bold text-zinc-700 sm:col-span-2 dark:text-zinc-300">{children}</p>;
}

export function NumberField({
  accent,
  label,
  value,
  onChange,
  hint,
  step,
  wide,
}: {
  accent: Accent;
  label: ReactNode;
  value: string;
  onChange: (v: string) => void;
  hint?: ReactNode;
  step?: number | "any";
  wide?: boolean;
}) {
  return (
    <label className={`flex flex-col gap-1 text-sm${wide ? " sm:col-span-2" : ""}`}>
      {label}
      <input
        type="number"
        inputMode="decimal"
        className={inputClass(accent)}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        min={0}
        step={step}
      />
      {hint && <span className="text-xs text-zinc-500">{hint}</span>}
    </label>
  );
}

export function DateField({
  accent,
  label,
  value,
  onChange,
}: {
  accent: Accent;
  label: ReactNode;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      {label}
      <input type="date" className={inputClass(accent)} value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

export function SelectField<T extends string>({
  accent,
  label,
  value,
  onChange,
  options,
  wide,
}: {
  accent: Accent;
  label: ReactNode;
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
  wide?: boolean;
}) {
  return (
    <label className={`flex flex-col gap-1 text-sm${wide ? " sm:col-span-2" : ""}`}>
      {label}
      <select className={inputClass(accent)} value={value} onChange={(e) => onChange(e.target.value as T)}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function CheckboxField({
  label,
  checked,
  onChange,
}: {
  label: ReactNode;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-2 text-sm sm:col-span-2">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

export function ErrorList({ errors }: { errors: string[] }) {
  if (errors.length === 0) return null;
  return (
    <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-red-600 dark:text-red-400">
      {errors.map((err) => (
        <li key={err}>{err}</li>
      ))}
    </ul>
  );
}

export function ResultArea({ accent, children }: { accent: Accent; children: ReactNode }) {
  return <div className={`mt-6 space-y-3 border-t-2 ${BOX_BORDER[accent]} pt-6 dark:border-white/10`}>{children}</div>;
}

export function Headline({ caption, value }: { caption: ReactNode; value: ReactNode }) {
  return (
    <div>
      <p className="text-sm text-zinc-500">{caption}</p>
      <p className="text-3xl font-bold">{value}</p>
    </div>
  );
}

export function Lines({ children }: { children: ReactNode }) {
  return <ul className="space-y-0.5 text-sm text-zinc-600 dark:text-zinc-400">{children}</ul>;
}

export function Warning({ children }: { children: ReactNode }) {
  return <p className="text-sm text-amber-600 dark:text-amber-400">{children}</p>;
}

/** 빈 문자열은 0, 숫자가 아니면 NaN */
export function num(v: string): number {
  return v.trim() === "" ? 0 : Number(v);
}

export const won = (locale: "ko" | "en", v: number) =>
  locale === "ko" ? `${Math.round(v).toLocaleString("ko-KR")}원` : `₩${Math.round(v).toLocaleString("en-US")}`;

export const pct = (v: number, digits = 1) => `${(v * 100).toFixed(digits).replace(/\.0+$/, "")}%`;
