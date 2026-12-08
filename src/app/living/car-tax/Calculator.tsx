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
  num,
  pct,
  won,
} from "@/components/calc/Fields";
import { calculateCarTax, type CarFuel, type CarTaxRates } from "@/lib/calculators/car-tax";

const T = {
  ko: {
    fuel: "차종",
    combustion: "휘발유·경유·LPG·하이브리드",
    electric: "전기차·수소차",
    cc: "배기량 (cc)",
    regYear: "최초 등록 연도",
    regMonth: "최초 등록 월",
    taxYear: "과세 연도",
    errCc: "배기량을 1cc 이상으로 입력해 주세요.",
    errYear: "과세 연도는 최초 등록 연도의 다음 해부터 계산할 수 있습니다(등록한 해는 일할 계산).",
    caption: (y: number) => `${y}년 자동차세 합계(지방교육세 포함)`,
    half: (name: string, age: number, rate: number, car: string, edu: string) =>
      `${name}: 차령 ${age}년${rate > 0 ? `(${pct(rate, 0)} 경감)` : ""} · 자동차세 ${car} + 지방교육세 ${edu}`,
    first: "1기분(6월)",
    second: "2기분(12월)",
    base: (v: string, r: number | null) => (r ? `연 세액(경감 전): ${v} (cc당 ${r}원)` : `연 세액(경감 전): ${v}`),
    january: (v: string, d: string) => `1월에 연납하면 ${v} (약 ${d} 절약)`,
    tool: "자동차세 계산기",
  },
  en: {
    fuel: "Vehicle type",
    combustion: "Gasoline / diesel / LPG / hybrid",
    electric: "Electric / hydrogen",
    cc: "Engine displacement (cc)",
    regYear: "First registration year",
    regMonth: "First registration month",
    taxYear: "Tax year",
    errCc: "Please enter a displacement of at least 1cc.",
    errYear: "The tax year must be after the registration year (the first year is prorated by days).",
    caption: (y: number) => `${y} car tax total (incl. local education tax)`,
    half: (name: string, age: number, rate: number, car: string, edu: string) =>
      `${name}: vehicle age ${age}${rate > 0 ? ` (${pct(rate, 0)} off)` : ""} · car tax ${car} + education tax ${edu}`,
    first: "1st half (June)",
    second: "2nd half (December)",
    base: (v: string, r: number | null) => (r ? `Annual tax before age reduction: ${v} (₩${r}/cc)` : `Annual tax before age reduction: ${v}`),
    january: (v: string, d: string) => `Pay the whole year in January: ${v} (save about ${d})`,
    tool: "Car Tax Calculator",
  },
};

export default function Calculator({
  rates,
  defaultTaxYear,
  locale = "ko",
}: {
  rates: CarTaxRates;
  defaultTaxYear: number;
  locale?: "ko" | "en";
}) {
  const t = T[locale];
  const [fuel, setFuel] = useState<CarFuel>("combustion");
  const [cc, setCc] = useState("1998");
  const [regYear, setRegYear] = useState(String(defaultTaxYear - 5));
  const [regMonth, setRegMonth] = useState("3");
  const [taxYear, setTaxYear] = useState(String(defaultTaxYear));

  const ccNum = num(cc);
  const regYearNum = Math.floor(num(regYear));
  const taxYearNum = Math.floor(num(taxYear));
  const errors: string[] = [];
  if (fuel === "combustion" && (!Number.isFinite(ccNum) || ccNum < 1)) errors.push(t.errCc);
  if (!Number.isFinite(regYearNum) || !Number.isFinite(taxYearNum) || taxYearNum <= regYearNum || regYearNum < 1950) {
    errors.push(t.errYear);
  }
  const r =
    errors.length === 0
      ? calculateCarTax(
          { fuel, displacementCc: ccNum, registrationYear: regYearNum, registrationMonth: Number(regMonth), taxYear: taxYearNum },
          rates,
        )
      : null;

  return (
    <CalcBox accent="sky">
      <FieldGrid>
        <SelectField
          accent="sky"
          label={t.fuel}
          value={fuel}
          onChange={setFuel}
          options={[
            { value: "combustion", label: t.combustion },
            { value: "electric", label: t.electric },
          ]}
        />
        {fuel === "combustion" && <NumberField accent="sky" label={t.cc} value={cc} onChange={setCc} />}
        <NumberField accent="sky" label={t.regYear} value={regYear} onChange={setRegYear} />
        <SelectField
          accent="sky"
          label={t.regMonth}
          value={regMonth}
          onChange={setRegMonth}
          options={Array.from({ length: 12 }, (_, i) => ({ value: String(i + 1), label: String(i + 1) }))}
        />
        <NumberField accent="sky" label={t.taxYear} value={taxYear} onChange={setTaxYear} />
      </FieldGrid>
      <ErrorList errors={errors} />
      {r && (
        <ResultArea accent="sky">
          <Headline caption={t.caption(taxYearNum)} value={won(locale, r.annualTotal)} />
          <Lines>
            <li>{t.base(won(locale, r.baseAnnualTax), r.ratePerCc)}</li>
            {(
              [
                [t.first, r.firstHalf],
                [t.second, r.secondHalf],
              ] as const
            ).map(([name, h]) => (
              <li key={name}>{t.half(name, h.age, h.reductionRate, won(locale, h.carTax), won(locale, h.educationTax))}</li>
            ))}
            <li className="font-medium text-sky-700 dark:text-sky-400">
              {t.january(won(locale, r.januaryPayment), won(locale, r.januaryDiscount))}
            </li>
          </Lines>
          <div className="flex justify-center pt-2">
            <ResultShareCard
              toolName={t.tool}
              headline={won(locale, r.annualTotal)}
              lines={[t.january(won(locale, r.januaryPayment), won(locale, r.januaryDiscount))]}
              accentColor={ACCENT_HEX.sky}
            />
          </div>
        </ResultArea>
      )}
    </CalcBox>
  );
}
