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
  won,
} from "@/components/calc/Fields";
import { calculateCityGasBill, type CityGasRates } from "@/lib/calculators/city-gas-bill";

const T = {
  ko: {
    unit: "사용량 입력 방식",
    m3: "㎥ (계량기 숫자 차이)",
    mj: "MJ (고지서의 사용열량)",
    amountM3: "이번 달 사용량 (㎥)",
    amountMJ: "이번 달 사용열량 (MJ)",
    factor: "열량환산계수 (MJ/㎥)",
    factorHint: "고지서의 '보정계수 × 단위열량' 값. 모르면 기본값(약 42.7)을 쓰세요.",
    price: "MJ당 단가 (원)",
    priceHint: "기본값: 서울도시가스 주택용. 지역 도시가스사 요금표 값으로 바꿀 수 있어요.",
    basic: "기본요금 (원)",
    error: "사용량·계수·단가·기본요금은 0 이상의 숫자로 입력해 주세요.",
    caption: "예상 도시가스 요금(부가세 포함)",
    usage: (mj: string, c: string) => `사용열량 ${mj}MJ → 사용요금 ${c}`,
    basicLine: (v: string) => `기본요금 ${v}`,
    vat: (v: string) => `부가가치세 ${v}`,
    tool: "도시가스요금 계산기",
  },
  en: {
    unit: "Input type",
    m3: "㎥ (meter reading difference)",
    mj: "MJ (energy shown on the bill)",
    amountM3: "Usage this month (㎥)",
    amountMJ: "Energy used this month (MJ)",
    factor: "Heat conversion factor (MJ/㎥)",
    factorHint: "The 'correction factor × unit heat value' on your bill. If unsure, keep the default (about 42.7).",
    price: "Price per MJ (₩)",
    priceHint: "Default: Seoul City Gas residential rate. Change it to your local gas company's rate.",
    basic: "Basic monthly fee (₩)",
    error: "Usage, factor, price and basic fee must be numbers of 0 or more.",
    caption: "Estimated city gas bill (incl. VAT)",
    usage: (mj: string, c: string) => `${mj} MJ used → usage charge ${c}`,
    basicLine: (v: string) => `Basic fee ${v}`,
    vat: (v: string) => `VAT ${v}`,
    tool: "City Gas Bill Calculator",
  },
};

export default function Calculator({ rates, locale = "ko" }: { rates: CityGasRates; locale?: "ko" | "en" }) {
  const t = T[locale];
  const [unit, setUnit] = useState<"m3" | "mj">("m3");
  const [amount, setAmount] = useState("50");
  const [factor, setFactor] = useState(String(rates.defaultHeatFactor));
  const [price, setPrice] = useState(String(rates.unitPricePerMJ));
  const [basic, setBasic] = useState(String(rates.basicFee));

  const values = [num(amount), num(factor), num(price), num(basic)];
  const errors = values.some((v) => !Number.isFinite(v) || v < 0) ? [t.error] : [];
  const r =
    errors.length === 0
      ? calculateCityGasBill(
          { unit, amount: values[0], heatFactor: values[1], unitPricePerMJ: values[2], basicFee: values[3] },
          rates,
        )
      : null;

  return (
    <CalcBox accent="sky">
      <FieldGrid>
        <SelectField
          accent="sky"
          label={t.unit}
          value={unit}
          onChange={setUnit}
          options={[
            { value: "m3", label: t.m3 },
            { value: "mj", label: t.mj },
          ]}
        />
        <NumberField accent="sky" label={unit === "m3" ? t.amountM3 : t.amountMJ} value={amount} onChange={setAmount} step="any" />
        {unit === "m3" && (
          <NumberField accent="sky" label={t.factor} value={factor} onChange={setFactor} hint={t.factorHint} step="any" wide />
        )}
        <NumberField accent="sky" label={t.price} value={price} onChange={setPrice} hint={t.priceHint} step="any" />
        <NumberField accent="sky" label={t.basic} value={basic} onChange={setBasic} />
      </FieldGrid>
      <ErrorList errors={errors} />
      {r && (
        <ResultArea accent="sky">
          <Headline caption={t.caption} value={won(locale, r.total)} />
          <Lines>
            <li>{t.usage(r.usageMJ.toLocaleString(), won(locale, r.usageCharge))}</li>
            <li>{t.basicLine(won(locale, r.basicFee))}</li>
            <li>{t.vat(won(locale, r.vat))}</li>
          </Lines>
          <div className="flex justify-center pt-2">
            <ResultShareCard
              toolName={t.tool}
              headline={won(locale, r.total)}
              lines={[t.usage(r.usageMJ.toLocaleString(), won(locale, r.usageCharge))]}
              accentColor={ACCENT_HEX.sky}
            />
          </div>
        </ResultArea>
      )}
    </CalcBox>
  );
}
