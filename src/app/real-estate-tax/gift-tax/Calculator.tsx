"use client";

import { useState } from "react";
import ResultShareCard from "@/components/ResultShareCard";
import {
  ACCENT_HEX,
  CalcBox,
  CheckboxField,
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
import { calculateGiftTax, type GiftRelation, type GiftTaxRates } from "@/lib/calculators/gift-tax";

const T = {
  ko: {
    amount: "이번에 받는 증여재산 (원)",
    relation: "주는 사람과의 관계",
    relations: {
      spouse: "배우자",
      parentToAdultChild: "부모·조부모 → 성년 자녀",
      parentToMinorChild: "부모·조부모 → 미성년 자녀",
      childToParent: "자녀 → 부모(직계비속 → 직계존속)",
      otherRelative: "기타 친족(형제자매, 6촌 혈족·4촌 인척)",
      other: "그 외 타인",
    } satisfies Record<GiftRelation, string>,
    prior: "같은 그룹에서 최근 10년간 받은 증여 (원)",
    priorHint: "부모 쪽은 아버지·어머니(조부모 포함) 증여를 합산합니다. 없으면 0.",
    priorTax: "그때 낸 증여세 (원, 모르면 비워 두기)",
    marriage: "혼인·출산 증여재산공제 적용액 (원, 최대 1억)",
    marriageHint: "혼인신고일 전후 2년 또는 자녀 출생·입양일부터 2년 이내 받은 경우.",
    skip: "조부모가 손주에게 주는 세대생략 증여입니다(부모 생존)",
    onTime: "기한 내 신고(증여받은 달의 말일부터 3개월)",
    error: "금액은 0 이상의 숫자로 입력해 주세요.",
    caption: "납부할 증여세",
    total: (v: string) => `합산 증여재산 ${v}`,
    deduction: (v: string) => `증여재산공제 −${v}`,
    taxBase: (v: string) => `과세표준 ${v}`,
    computed: (v: string) => `산출세액 ${v}`,
    surcharge: (v: string) => `세대생략 할증 +${v}`,
    priorCredit: (v: string) => `이전 증여세 공제 −${v}`,
    filing: (v: string) => `신고세액공제(3%) −${v}`,
    tool: "증여세 계산기",
  },
  en: {
    amount: "Gift received this time (₩)",
    relation: "Giver's relationship to you",
    relations: {
      spouse: "Spouse",
      parentToAdultChild: "Parent/grandparent → adult child",
      parentToMinorChild: "Parent/grandparent → minor child",
      childToParent: "Child → parent",
      otherRelative: "Other relative (siblings, etc.)",
      other: "Non-relative",
    } satisfies Record<GiftRelation, string>,
    prior: "Gifts from the same group in the last 10 years (₩)",
    priorHint: "Gifts from father and mother (and grandparents) are combined. Enter 0 if none.",
    priorTax: "Gift tax paid on them (₩, leave blank if unknown)",
    marriage: "Marriage/childbirth deduction to apply (₩, up to ₩100M)",
    marriageHint: "For gifts within 2 years before/after marriage registration or within 2 years of a child's birth/adoption.",
    skip: "Generation-skipping gift (grandparent → grandchild while the parent is alive)",
    onTime: "Filed on time (within 3 months after the end of the gift month)",
    error: "Amounts must be numbers of 0 or more.",
    caption: "Gift tax payable",
    total: (v: string) => `Total aggregated gifts ${v}`,
    deduction: (v: string) => `Gift deduction −${v}`,
    taxBase: (v: string) => `Tax base ${v}`,
    computed: (v: string) => `Computed tax ${v}`,
    surcharge: (v: string) => `Generation-skipping surcharge +${v}`,
    priorCredit: (v: string) => `Credit for prior gift tax −${v}`,
    filing: (v: string) => `Filing credit (3%) −${v}`,
    tool: "Gift Tax Calculator",
  },
};

export default function Calculator({ rates, locale = "ko" }: { rates: GiftTaxRates; locale?: "ko" | "en" }) {
  const t = T[locale];
  const [amount, setAmount] = useState("100000000");
  const [relation, setRelation] = useState<GiftRelation>("parentToAdultChild");
  const [prior, setPrior] = useState("0");
  const [priorTax, setPriorTax] = useState("");
  const [marriage, setMarriage] = useState("0");
  const [skip, setSkip] = useState(false);
  const [onTime, setOnTime] = useState(true);

  const isParent = relation === "parentToAdultChild" || relation === "parentToMinorChild";
  const values = [num(amount), num(prior), num(priorTax), num(marriage)];
  const errors = values.some((v) => !Number.isFinite(v) || v < 0) ? [t.error] : [];
  const r =
    errors.length === 0
      ? calculateGiftTax(
          {
            amount: values[0],
            relation,
            priorGifts: values[1],
            priorTaxPaid: priorTax.trim() === "" ? null : values[2],
            marriageBirthDeduction: isParent ? values[3] : 0,
            generationSkipping: isParent && skip,
            fileOnTime: onTime,
          },
          rates,
        )
      : null;

  return (
    <CalcBox accent="lime">
      <FieldGrid>
        <NumberField accent="lime" label={t.amount} value={amount} onChange={setAmount} />
        <SelectField
          accent="lime"
          label={t.relation}
          value={relation}
          onChange={setRelation}
          options={(Object.keys(t.relations) as GiftRelation[]).map((k) => ({ value: k, label: t.relations[k] }))}
        />
        <NumberField accent="lime" label={t.prior} value={prior} onChange={setPrior} hint={t.priorHint} />
        <NumberField accent="lime" label={t.priorTax} value={priorTax} onChange={setPriorTax} />
        {isParent && (
          <>
            <NumberField accent="lime" label={t.marriage} value={marriage} onChange={setMarriage} hint={t.marriageHint} wide />
            <CheckboxField label={t.skip} checked={skip} onChange={setSkip} />
          </>
        )}
        <CheckboxField label={t.onTime} checked={onTime} onChange={setOnTime} />
      </FieldGrid>
      <ErrorList errors={errors} />
      {r && (
        <ResultArea accent="lime">
          <Headline caption={t.caption} value={won(locale, r.payable)} />
          <Lines>
            <li>{t.total(won(locale, r.totalGifts))}</li>
            <li>{t.deduction(won(locale, r.deduction))}</li>
            <li>{t.taxBase(won(locale, r.taxBase))}</li>
            <li>{t.computed(won(locale, r.computedTax))}</li>
            {r.surcharge > 0 && <li>{t.surcharge(won(locale, r.surcharge))}</li>}
            {r.priorTaxCredit > 0 && <li>{t.priorCredit(won(locale, r.priorTaxCredit))}</li>}
            {r.filingCredit > 0 && <li>{t.filing(won(locale, r.filingCredit))}</li>}
          </Lines>
          <div className="flex justify-center pt-2">
            <ResultShareCard
              toolName={t.tool}
              headline={won(locale, r.payable)}
              lines={[`${t.relations[relation]} · ${won(locale, values[0])}`]}
              accentColor={ACCENT_HEX.lime}
            />
          </div>
        </ResultArea>
      )}
    </CalcBox>
  );
}
