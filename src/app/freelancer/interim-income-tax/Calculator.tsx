"use client";

import { useState } from "react";
import ResultShareCard from "@/components/ResultShareCard";
import {
  ACCENT_HEX,
  CalcBox,
  ErrorList,
  FieldGrid,
  Headline,
  Lines,
  NumberField,
  ResultArea,
  Warning,
  num,
  won,
} from "@/components/calc/Fields";
import { calculateInterimIncomeTax, type InterimIncomeTaxRates } from "@/lib/calculators/interim-income-tax";

const T = {
  ko: {
    base: "직전 연도 종합소득세 결정세액 (원)",
    baseHint: "5월 확정신고서의 '결정세액'(지방소득세 제외). 홈택스 신고 내역에서 확인할 수 있어요.",
    error: "결정세액은 0 이상의 숫자로 입력해 주세요.",
    caption: "11월 중간예납 고지 예상액",
    below: (v: string) => `계산상 ${v}이지만 50만원 미만이라 고지되지 않습니다(소액 부징수).`,
    due: (v: string) => `11월 30일까지 납부: ${v}`,
    installment: (v: string) => `분납 가능액(다음 해 1월 31일까지): 최대 ${v}`,
    noInstallment: "1천만원 이하라 분납 대상이 아닙니다.",
    tool: "종합소득세 중간예납 계산기",
  },
  en: {
    base: "Last year's determined income tax (₩)",
    baseHint: "The 'determined tax' on your May return (excluding local income tax), shown in Hometax filing history.",
    error: "Please enter a tax amount of 0 or more.",
    caption: "Expected November interim prepayment",
    below: (v: string) => `Computed amount is ${v}, but under ₩500,000 it is not billed (small-amount exemption).`,
    due: (v: string) => `Pay by November 30: ${v}`,
    installment: (v: string) => `Can be deferred to January 31 next year: up to ${v}`,
    noInstallment: "₩10 million or less, so installments are not available.",
    tool: "Interim Income Tax Calculator",
  },
};

export default function Calculator({ rates, locale = "ko" }: { rates: InterimIncomeTaxRates; locale?: "ko" | "en" }) {
  const t = T[locale];
  const [base, setBase] = useState("3000000");
  const baseNum = num(base);
  const errors = !Number.isFinite(baseNum) || baseNum < 0 ? [t.error] : [];
  const r = errors.length === 0 ? calculateInterimIncomeTax(baseNum, rates) : null;

  return (
    <CalcBox accent="rose">
      <FieldGrid>
        <NumberField accent="rose" label={t.base} value={base} onChange={setBase} hint={t.baseHint} wide />
      </FieldGrid>
      <ErrorList errors={errors} />
      {r && (
        <ResultArea accent="rose">
          <Headline caption={t.caption} value={won(locale, r.interimTax)} />
          {r.isBelowMinimum ? (
            <Warning>{t.below(won(locale, r.computedTax))}</Warning>
          ) : (
            <Lines>
              <li>{t.due(won(locale, r.dueByNovember))}</li>
              <li>{r.maxInstallment > 0 ? t.installment(won(locale, r.maxInstallment)) : t.noInstallment}</li>
            </Lines>
          )}
          <div className="flex justify-center pt-2">
            <ResultShareCard toolName={t.tool} headline={won(locale, r.interimTax)} accentColor={ACCENT_HEX.rose} />
          </div>
        </ResultArea>
      )}
    </CalcBox>
  );
}
