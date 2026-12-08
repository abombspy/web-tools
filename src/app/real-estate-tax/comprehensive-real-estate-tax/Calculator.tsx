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
import {
  calculateComprehensiveRealEstateTax,
  type ComprehensiveRealEstateTaxInput,
  type ComprehensiveRealEstateTaxRates,
} from "@/lib/calculators/comprehensive-real-estate-tax";

type Ownership = ComprehensiveRealEstateTaxInput["ownership"];

const T = {
  ko: {
    price: "보유 주택 공시가격 합계 (원)",
    priceHint: "본인 명의 주택만. 부동산공시가격알리미에서 확인할 수 있어요.",
    ownership: "보유 형태",
    options: { one: "1세대1주택", two: "2주택 이하(1세대1주택 아님)", threePlus: "3주택 이상" } satisfies Record<Ownership, string>,
    age: "나이 (만, 12월 1일 기준)",
    holding: "보유 기간 (년)",
    error: "금액·나이·기간은 0 이상의 숫자로 입력해 주세요.",
    caption: "종합부동산세 + 농어촌특별세",
    none: (d: string) => `공시가격 합계가 기본공제(${d}) 이하라 종부세가 없습니다.`,
    base: (v: string) => `과세표준 ${v}`,
    gross: (v: string) => `세율 적용 세액 ${v}`,
    ptCredit: (v: string, pt: string) => `재산세 중복분 공제 −${v} (추정 재산세 ${pt})`,
    credit: (a: number, h: number, v: string) => `고령자 ${pct(a, 0)} + 장기보유 ${pct(h, 0)} 세액공제 −${v}`,
    tax: (v: string) => `종합부동산세 ${v}`,
    rural: (v: string) => `농어촌특별세(20%) ${v}`,
    tool: "종합부동산세 계산기",
  },
  en: {
    price: "Total official price of homes owned (₩)",
    priceHint: "Only homes in your own name. Check the official price on the government price portal.",
    ownership: "Ownership",
    options: { one: "One home per household", two: "Up to 2 homes (not one-home)", threePlus: "3 or more homes" } satisfies Record<Ownership, string>,
    age: "Age (as of December 1)",
    holding: "Years held",
    error: "Amount, age and years must be numbers of 0 or more.",
    caption: "Comprehensive real estate tax + rural special tax",
    none: (d: string) => `The total is within the basic deduction (${d}), so no tax is due.`,
    base: (v: string) => `Tax base ${v}`,
    gross: (v: string) => `Tax at statutory rates ${v}`,
    ptCredit: (v: string, pt: string) => `Credit for overlapping property tax −${v} (estimated property tax ${pt})`,
    credit: (a: number, h: number, v: string) => `Senior ${pct(a, 0)} + long-term holding ${pct(h, 0)} credit −${v}`,
    tax: (v: string) => `Comprehensive real estate tax ${v}`,
    rural: (v: string) => `Rural special tax (20%) ${v}`,
    tool: "Comprehensive Real Estate Tax Calculator",
  },
};

export default function Calculator({
  rates,
  locale = "ko",
}: {
  rates: ComprehensiveRealEstateTaxRates;
  locale?: "ko" | "en";
}) {
  const t = T[locale];
  const [price, setPrice] = useState("2000000000");
  const [ownership, setOwnership] = useState<Ownership>("one");
  const [age, setAge] = useState("62");
  const [holding, setHolding] = useState("8");

  const v = [num(price), num(age), num(holding)];
  const errors = v.some((x) => !Number.isFinite(x) || x < 0) ? [t.error] : [];
  const r =
    errors.length === 0
      ? calculateComprehensiveRealEstateTax(
          { totalPublishedPrice: v[0], ownership, age: v[1], holdingYears: v[2] },
          rates,
        )
      : null;

  return (
    <CalcBox accent="lime">
      <FieldGrid>
        <NumberField accent="lime" label={t.price} value={price} onChange={setPrice} hint={t.priceHint} wide />
        <SelectField
          accent="lime"
          label={t.ownership}
          value={ownership}
          onChange={setOwnership}
          options={(Object.keys(t.options) as Ownership[]).map((k) => ({ value: k, label: t.options[k] }))}
          wide
        />
        {ownership === "one" && (
          <>
            <NumberField accent="lime" label={t.age} value={age} onChange={setAge} />
            <NumberField accent="lime" label={t.holding} value={holding} onChange={setHolding} />
          </>
        )}
      </FieldGrid>
      <ErrorList errors={errors} />
      {r && (
        <ResultArea accent="lime">
          <Headline caption={t.caption} value={won(locale, r.total)} />
          {r.taxBase === 0 ? (
            <Warning>{t.none(won(locale, r.deduction))}</Warning>
          ) : (
            <Lines>
              <li>{t.base(won(locale, r.taxBase))}</li>
              <li>{t.gross(won(locale, r.grossTax))}</li>
              <li>{t.ptCredit(won(locale, r.propertyTaxCredit), won(locale, r.propertyTaxEstimate))}</li>
              {r.oneHouseCredit > 0 && <li>{t.credit(r.ageCreditRate, r.holdingCreditRate, won(locale, r.oneHouseCredit))}</li>}
              <li>{t.tax(won(locale, r.comprehensiveTax))}</li>
              <li>{t.rural(won(locale, r.ruralSpecialTax))}</li>
            </Lines>
          )}
          <div className="flex justify-center pt-2">
            <ResultShareCard toolName={t.tool} headline={won(locale, r.total)} accentColor={ACCENT_HEX.lime} />
          </div>
        </ResultArea>
      )}
    </CalcBox>
  );
}
