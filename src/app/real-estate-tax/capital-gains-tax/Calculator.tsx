"use client";

import { useState } from "react";
import ResultShareCard from "@/components/ResultShareCard";
import {
  ACCENT_HEX,
  CalcBox,
  CheckboxField,
  DateField,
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
import { calculateCapitalGainsTax, type CapitalGainsTaxRates } from "@/lib/calculators/capital-gains-tax";
import { isValidDateString } from "@/lib/calculators/tax-utils";

const T = {
  ko: {
    sale: "양도가액 (원)",
    acq: "취득가액 (원)",
    expenses: "필요경비 (원)",
    expensesHint: "취득세, 중개보수, 법무사 비용, 확장·샷시 등 자본적 지출.",
    acqDate: "취득일",
    saleDate: "양도일(잔금일)",
    residence: "실제 거주 기간 (년)",
    houses: "양도일 현재 세대 보유 주택 수",
    houseOptions: ["1주택", "2주택", "3주택 이상"],
    acqRegulated: "취득 당시 조정대상지역이었습니다(비과세에 2년 거주 필요)",
    saleRegulated: "양도하는 주택이 조정대상지역에 있습니다(다주택 중과 판단)",
    basic: "올해 다른 부동산 양도로 기본공제(250만원)를 아직 쓰지 않았습니다",
    errNum: "금액은 0 이상의 숫자로 입력해 주세요.",
    errDate: "취득일과 양도일을 올바르게 입력해 주세요(양도일이 더 늦어야 합니다).",
    caption: "양도소득세 + 지방소득세",
    noGain: "양도차익이 없어 세금이 없습니다.",
    exempt: "1세대1주택 비과세 대상입니다(양도가 12억원 이하).",
    notEligible: "1주택이지만 비과세 요건(2년 보유, 취득 당시 조정지역이면 2년 거주)을 채우지 못해 과세됩니다.",
    gain: (v: string, y: number) => `양도차익 ${v} (보유 ${y}년)`,
    taxable: (v: string) => `12억 초과분 과세 양도차익 ${v}`,
    ltd: (r: number, v: string) => `장기보유특별공제 ${pct(r, 0)} −${v}`,
    ltdNone: "중과 대상이라 장기보유특별공제 배제",
    basicLine: (v: string) => `기본공제 −${v}`,
    base: (v: string) => `과세표준 ${v}`,
    rate: {
      shortUnder1: "보유 1년 미만 단기세율 70%",
      shortUnder2: "보유 2년 미만 단기세율 60%",
      basic: "기본세율(6~45%)",
      surcharge: "다주택 중과세율(기본세율 + 가산)",
    },
    income: (v: string) => `양도소득세 ${v}`,
    local: (v: string) => `지방소득세 ${v}`,
    tool: "양도소득세 계산기",
  },
  en: {
    sale: "Sale price (₩)",
    acq: "Purchase price (₩)",
    expenses: "Deductible expenses (₩)",
    expensesHint: "Acquisition tax, agent and legal fees, capital improvements.",
    acqDate: "Acquisition date",
    saleDate: "Sale date (final payment)",
    residence: "Years actually lived in (years)",
    houses: "Homes owned by the household on the sale date",
    houseOptions: ["1 home", "2 homes", "3 or more"],
    acqRegulated: "It was in a regulated area when acquired (2-year residence required for exemption)",
    saleRegulated: "The home being sold is in a regulated area (multi-home surcharge)",
    basic: "The ₩2.5M annual basic deduction has not been used on another sale this year",
    errNum: "Amounts must be numbers of 0 or more.",
    errDate: "Please enter valid dates (the sale date must be later).",
    caption: "Capital gains tax + local income tax",
    noGain: "No gain, so no tax.",
    exempt: "Exempt as a one-household-one-home sale (₩1.2B or less).",
    notEligible: "One home, but the exemption conditions (2-year holding, 2-year residence if acquired in a regulated area) are not met.",
    gain: (v: string, y: number) => `Gain ${v} (held ${y} years)`,
    taxable: (v: string) => `Taxable gain on the portion over ₩1.2B: ${v}`,
    ltd: (r: number, v: string) => `Long-term holding deduction ${pct(r, 0)} −${v}`,
    ltdNone: "Surcharged sale: no long-term holding deduction",
    basicLine: (v: string) => `Basic deduction −${v}`,
    base: (v: string) => `Tax base ${v}`,
    rate: {
      shortUnder1: "Short-term rate 70% (held under 1 year)",
      shortUnder2: "Short-term rate 60% (held under 2 years)",
      basic: "Basic progressive rates (6–45%)",
      surcharge: "Multi-home surcharge (basic rates + extra)",
    },
    income: (v: string) => `Capital gains tax ${v}`,
    local: (v: string) => `Local income tax ${v}`,
    tool: "Capital Gains Tax Calculator",
  },
};

export default function Calculator({ rates, locale = "ko" }: { rates: CapitalGainsTaxRates; locale?: "ko" | "en" }) {
  const t = T[locale];
  const [sale, setSale] = useState("1500000000");
  const [acq, setAcq] = useState("700000000");
  const [expenses, setExpenses] = useState("20000000");
  const [acqDate, setAcqDate] = useState("2016-03-01");
  const [saleDate, setSaleDate] = useState("2027-03-01");
  const [residence, setResidence] = useState("5");
  const [houses, setHouses] = useState<"1" | "2" | "3">("1");
  const [acqRegulated, setAcqRegulated] = useState(false);
  const [saleRegulated, setSaleRegulated] = useState(false);
  const [basic, setBasic] = useState(true);

  const v = [num(sale), num(acq), num(expenses), num(residence)];
  const errors: string[] = [];
  if (v.some((x) => !Number.isFinite(x) || x < 0)) errors.push(t.errNum);
  if (!isValidDateString(acqDate) || !isValidDateString(saleDate) || saleDate <= acqDate) errors.push(t.errDate);
  const houseCount = Number(houses) as 1 | 2 | 3;
  const r =
    errors.length === 0
      ? calculateCapitalGainsTax(
          {
            salePrice: v[0],
            acquisitionPrice: v[1],
            expenses: v[2],
            acquisitionDate: acqDate,
            saleDate,
            residenceYears: v[3],
            houseCount,
            acquiredInRegulatedArea: acqRegulated,
            saleInRegulatedArea: saleRegulated,
            applyBasicDeduction: basic,
          },
          rates,
        )
      : null;

  return (
    <CalcBox accent="lime">
      <FieldGrid>
        <NumberField accent="lime" label={t.sale} value={sale} onChange={setSale} />
        <NumberField accent="lime" label={t.acq} value={acq} onChange={setAcq} />
        <NumberField accent="lime" label={t.expenses} value={expenses} onChange={setExpenses} hint={t.expensesHint} wide />
        <DateField accent="lime" label={t.acqDate} value={acqDate} onChange={setAcqDate} />
        <DateField accent="lime" label={t.saleDate} value={saleDate} onChange={setSaleDate} />
        <NumberField accent="lime" label={t.residence} value={residence} onChange={setResidence} />
        <SelectField
          accent="lime"
          label={t.houses}
          value={houses}
          onChange={setHouses}
          options={(["1", "2", "3"] as const).map((k, i) => ({ value: k, label: t.houseOptions[i] }))}
        />
        {houseCount === 1 ? (
          <CheckboxField label={t.acqRegulated} checked={acqRegulated} onChange={setAcqRegulated} />
        ) : (
          <CheckboxField label={t.saleRegulated} checked={saleRegulated} onChange={setSaleRegulated} />
        )}
        <CheckboxField label={t.basic} checked={basic} onChange={setBasic} />
      </FieldGrid>
      <ErrorList errors={errors} />
      {r && (
        <ResultArea accent="lime">
          <Headline caption={t.caption} value={won(locale, r.total)} />
          {r.exemptReason === "noGain" && <Warning>{t.noGain}</Warning>}
          {r.exemptReason === "oneHouse" && <Warning>{t.exempt}</Warning>}
          {houseCount === 1 && !r.oneHouseEligible && r.exemptReason !== "noGain" && <Warning>{t.notEligible}</Warning>}
          {!r.isFullyExempt && (
            <Lines>
              <li>{t.gain(won(locale, r.gain), r.holdingYears)}</li>
              {r.taxableGain !== r.gain && <li>{t.taxable(won(locale, r.taxableGain))}</li>}
              <li>{r.isSurcharged ? t.ltdNone : t.ltd(r.longTermDeductionRate, won(locale, r.longTermDeduction))}</li>
              {r.basicDeduction > 0 && <li>{t.basicLine(won(locale, r.basicDeduction))}</li>}
              <li>{t.base(won(locale, r.taxBase))}</li>
              <li>{t.rate[r.appliedRateLabel]}</li>
              <li>{t.income(won(locale, r.incomeTax))}</li>
              <li>{t.local(won(locale, r.localIncomeTax))}</li>
            </Lines>
          )}
          <div className="flex justify-center pt-2">
            <ResultShareCard
              toolName={t.tool}
              headline={won(locale, r.total)}
              lines={[t.gain(won(locale, r.gain), r.holdingYears)]}
              accentColor={ACCENT_HEX.lime}
            />
          </div>
        </ResultArea>
      )}
    </CalcBox>
  );
}
