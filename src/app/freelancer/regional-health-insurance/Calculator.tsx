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
  SectionTitle,
  num,
  won,
} from "@/components/calc/Fields";
import {
  calculateRegionalHealthInsurance,
  type RegionalHealthInsuranceRates,
} from "@/lib/calculators/regional-health-insurance";

const T = {
  ko: {
    income: "소득 (연간)",
    business: "사업·이자·배당·기타소득 (원)",
    businessHint: "사업소득은 수입에서 필요경비를 뺀 소득금액. 종합소득세 신고서 기준.",
    wage: "근로·연금소득 (원)",
    wageHint: "50%만 반영됩니다.",
    property: "재산",
    taxBase: "재산세 과세표준 합계 (원)",
    taxBaseHint: "주택은 공시가격 × 공정시장가액비율(보통 60%, 1주택 특례 43~45%). 재산세 고지서에서 확인.",
    deposit: "전월세 보증금 (원)",
    rent: "월세 (원)",
    error: "금액은 0 이상의 숫자로 입력해 주세요.",
    caption: "월 건강보험료 + 장기요양보험료",
    incomeLine: (m: string, p: string) => `소득월액 ${m} → 소득보험료 ${p}`,
    minimum: (p: string) => `연소득 336만원 이하라 최저보험료 ${p} 적용`,
    propertyLine: (a: string, g: number, s: number, p: string) =>
      g === 0 ? `재산 ${a}(공제 후 0원) → 재산보험료 0원` : `재산 ${a} → ${g}등급 ${s}점 → 재산보험료 ${p}`,
    health: (v: string) => `건강보험료 ${v}`,
    ltc: (v: string) => `장기요양보험료 ${v}`,
    tool: "지역가입자 건강보험료 계산기",
  },
  en: {
    income: "Annual income",
    business: "Business, interest, dividend & other income (₩)",
    businessHint: "Business income means revenue minus expenses, as on your income tax return.",
    wage: "Wage & pension income (₩)",
    wageHint: "Only 50% is counted.",
    property: "Property",
    taxBase: "Total property-tax base (₩)",
    taxBaseHint: "For a home: official price × fair-market ratio (usually 60%; 43–45% for a single home). See your property tax bill.",
    deposit: "Rental deposit (₩)",
    rent: "Monthly rent (₩)",
    error: "Amounts must be numbers of 0 or more.",
    caption: "Monthly health + long-term care premium",
    incomeLine: (m: string, p: string) => `Monthly income ${m} → income premium ${p}`,
    minimum: (p: string) => `Annual income ≤ ₩3.36M, so the minimum premium ${p} applies`,
    propertyLine: (a: string, g: number, s: number, p: string) =>
      g === 0 ? `Property ${a} (₩0 after deduction) → property premium ₩0` : `Property ${a} → grade ${g}, ${s} points → property premium ${p}`,
    health: (v: string) => `Health insurance ${v}`,
    ltc: (v: string) => `Long-term care ${v}`,
    tool: "Regional Health Insurance Calculator",
  },
};

export default function Calculator({
  rates,
  locale = "ko",
}: {
  rates: RegionalHealthInsuranceRates;
  locale?: "ko" | "en";
}) {
  const t = T[locale];
  const [business, setBusiness] = useState("30000000");
  const [wage, setWage] = useState("0");
  const [taxBase, setTaxBase] = useState("0");
  const [deposit, setDeposit] = useState("100000000");
  const [rent, setRent] = useState("500000");

  const v = [num(business), num(wage), num(taxBase), num(deposit), num(rent)];
  const errors = v.some((x) => !Number.isFinite(x) || x < 0) ? [t.error] : [];
  const r =
    errors.length === 0
      ? calculateRegionalHealthInsurance(
          { businessEtcIncome: v[0], wageAndPensionIncome: v[1], propertyTaxBase: v[2], rentDeposit: v[3], monthlyRent: v[4] },
          rates,
        )
      : null;

  return (
    <CalcBox accent="rose">
      <FieldGrid>
        <SectionTitle>{t.income}</SectionTitle>
        <NumberField accent="rose" label={t.business} value={business} onChange={setBusiness} hint={t.businessHint} />
        <NumberField accent="rose" label={t.wage} value={wage} onChange={setWage} hint={t.wageHint} />
        <SectionTitle>{t.property}</SectionTitle>
        <NumberField accent="rose" label={t.taxBase} value={taxBase} onChange={setTaxBase} hint={t.taxBaseHint} wide />
        <NumberField accent="rose" label={t.deposit} value={deposit} onChange={setDeposit} />
        <NumberField accent="rose" label={t.rent} value={rent} onChange={setRent} />
      </FieldGrid>
      <ErrorList errors={errors} />
      {r && (
        <ResultArea accent="rose">
          <Headline caption={t.caption} value={won(locale, r.total)} />
          <Lines>
            <li>
              {r.isMinimumApplied
                ? t.minimum(won(locale, r.incomePremium))
                : t.incomeLine(won(locale, r.monthlyIncome), won(locale, r.incomePremium))}
            </li>
            <li>{t.propertyLine(won(locale, r.propertyAmount), r.propertyGrade, r.propertyScore, won(locale, r.propertyPremium))}</li>
            <li>{t.health(won(locale, r.healthPremium))}</li>
            <li>{t.ltc(won(locale, r.longTermCarePremium))}</li>
          </Lines>
          <div className="flex justify-center pt-2">
            <ResultShareCard toolName={t.tool} headline={won(locale, r.total)} accentColor={ACCENT_HEX.rose} />
          </div>
        </ResultArea>
      )}
    </CalcBox>
  );
}
