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
  SelectField,
  Warning,
  num,
  pct,
  won,
} from "@/components/calc/Fields";
import { calculateDsr, type DsrRates } from "@/lib/calculators/dsr";

type Region = "capitalArea" | "nonCapitalArea";
type Lender = "bank" | "nonBank";

const T = {
  ko: {
    income: "연소득 (세전, 원)",
    existing: "기존 대출 연간 원리금 상환액 (원)",
    existingHint: "모든 대출의 1년 치 원금+이자. 없으면 0.",
    rate: "신규 대출 금리 (연 %)",
    years: "대출 기간 (년)",
    region: "주택 소재지",
    regions: { capitalArea: "수도권·규제지역", nonCapitalArea: "지방" } satisfies Record<Region, string>,
    lender: "금융기관",
    lenders: { bank: "은행 (DSR 40%)", nonBank: "제2금융권 (DSR 50%)" } satisfies Record<Lender, string>,
    stress: "스트레스 금리 (%p)",
    stressHint: "지역을 고르면 기본값이 바뀝니다. 고정·혼합형 금리는 은행에 반영 비율을 확인해 직접 고치세요.",
    desired: "원하는 대출금액 (원, 선택)",
    error: "소득은 0보다 크게, 나머지는 0 이상으로 입력해 주세요. 기간은 1년 이상이어야 합니다.",
    caption: "스트레스 DSR 기준 최대 대출 가능액",
    annual: (max: string, avail: string) => `연 원리금 한도 ${max} 중 신규 대출에 쓸 수 있는 금액 ${avail}`,
    applied: (r: number) => `한도 계산 금리 ${r.toFixed(2)}% (실제 금리 + 스트레스 금리)`,
    noStress: (v: string) => `스트레스 금리가 없었다면 ${v}`,
    monthly: (v: string) => `최대로 빌리면 실제 월 상환액 약 ${v} (원리금균등)`,
    existingDsr: (v: string) => `기존 대출 DSR ${v}`,
    desiredLine: (d: string, m: string) => `원하는 금액의 DSR ${d} · 월 상환액 약 ${m}`,
    over: "원하는 금액은 DSR 한도를 넘습니다.",
    tool: "DSR 대출한도 계산기",
  },
  en: {
    income: "Annual income (pre-tax, ₩)",
    existing: "Annual principal + interest on existing loans (₩)",
    existingHint: "One year of payments on all loans. 0 if none.",
    rate: "New loan interest rate (% per year)",
    years: "Loan term (years)",
    region: "Property location",
    regions: { capitalArea: "Seoul metro / regulated area", nonCapitalArea: "Other regions" } satisfies Record<Region, string>,
    lender: "Lender",
    lenders: { bank: "Bank (DSR 40%)", nonBank: "Non-bank (DSR 50%)" } satisfies Record<Lender, string>,
    stress: "Stress rate (%p)",
    stressHint: "The default changes with the region. For fixed or hybrid rates, ask the lender for the applied share and edit it.",
    desired: "Loan amount you want (₩, optional)",
    error: "Income must be above 0, other values 0 or more, and the term at least 1 year.",
    caption: "Maximum loan under stress DSR",
    annual: (max: string, avail: string) => `Annual repayment limit ${max}, available for the new loan ${avail}`,
    applied: (r: number) => `Rate used for the limit: ${r.toFixed(2)}% (actual + stress)`,
    noStress: (v: string) => `Without the stress rate: ${v}`,
    monthly: (v: string) => `Actual monthly payment at the maximum: about ${v} (equal installments)`,
    existingDsr: (v: string) => `DSR of existing loans ${v}`,
    desiredLine: (d: string, m: string) => `DSR for the amount you want ${d} · monthly payment about ${m}`,
    over: "The amount you want exceeds the DSR limit.",
    tool: "DSR Loan Limit Calculator",
  },
};

export default function Calculator({ rates, locale = "ko" }: { rates: DsrRates; locale?: "ko" | "en" }) {
  const t = T[locale];
  const [income, setIncome] = useState("60000000");
  const [existing, setExisting] = useState("0");
  const [rate, setRate] = useState("4.0");
  const [years, setYears] = useState("30");
  const [region, setRegion] = useState<Region>("capitalArea");
  const [lender, setLender] = useState<Lender>("bank");
  const [stress, setStress] = useState(String(rates.stressRate.capitalArea * 100));
  const [desired, setDesired] = useState("");

  const onRegion = (r: Region) => {
    setRegion(r);
    setStress(String(Math.round(rates.stressRate[r] * 10000) / 100));
  };

  const v = [num(income), num(existing), num(rate), num(years), num(stress), num(desired)];
  const errors = v.some((x) => !Number.isFinite(x) || x < 0) || v[0] <= 0 || v[3] < 1 ? [t.error] : [];
  const r =
    errors.length === 0
      ? calculateDsr({
          annualIncome: v[0],
          existingAnnualDebtService: v[1],
          annualRatePercent: v[2],
          years: v[3],
          stressRatePercent: v[4],
          limitRatio: rates.limitRatio[lender],
          desiredLoan: desired.trim() === "" ? null : v[5],
        })
      : null;

  return (
    <CalcBox accent="sky">
      <FieldGrid>
        <NumberField accent="sky" label={t.income} value={income} onChange={setIncome} />
        <NumberField accent="sky" label={t.existing} value={existing} onChange={setExisting} hint={t.existingHint} />
        <NumberField accent="sky" label={t.rate} value={rate} onChange={setRate} step="any" />
        <NumberField accent="sky" label={t.years} value={years} onChange={setYears} />
        <SelectField
          accent="sky"
          label={t.region}
          value={region}
          onChange={onRegion}
          options={(Object.keys(t.regions) as Region[]).map((k) => ({ value: k, label: t.regions[k] }))}
        />
        <SelectField
          accent="sky"
          label={t.lender}
          value={lender}
          onChange={setLender}
          options={(Object.keys(t.lenders) as Lender[]).map((k) => ({ value: k, label: t.lenders[k] }))}
        />
        <NumberField accent="sky" label={t.stress} value={stress} onChange={setStress} hint={t.stressHint} step="any" />
        <NumberField accent="sky" label={t.desired} value={desired} onChange={setDesired} />
      </FieldGrid>
      <ErrorList errors={errors} />
      {r && (
        <ResultArea accent="sky">
          <Headline caption={t.caption} value={won(locale, r.maxLoan)} />
          <Lines>
            <li>{t.annual(won(locale, r.maxAnnualDebtService), won(locale, r.availableAnnualDebtService))}</li>
            <li>{t.applied(r.appliedRatePercent)}</li>
            <li>{t.noStress(won(locale, r.maxLoanWithoutStress))}</li>
            <li>{t.monthly(won(locale, r.monthlyPaymentAtMax))}</li>
            {v[1] > 0 && <li>{t.existingDsr(pct(r.existingDsr))}</li>}
            {r.desired && <li>{t.desiredLine(pct(r.desired.dsr), won(locale, r.desired.monthlyPayment))}</li>}
          </Lines>
          {r.desired && !r.desired.withinLimit && <Warning>{t.over}</Warning>}
          <div className="flex justify-center pt-2">
            <ResultShareCard
              toolName={t.tool}
              headline={won(locale, r.maxLoan)}
              lines={[t.applied(r.appliedRatePercent)]}
              accentColor={ACCENT_HEX.sky}
            />
          </div>
        </ResultArea>
      )}
    </CalcBox>
  );
}
