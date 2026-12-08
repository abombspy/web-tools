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
  calculateYearEndSettlement,
  type YearEndSettlementInput,
  type YearEndSettlementRates,
} from "@/lib/calculators/year-end-tax-settlement";

type Key = Exclude<keyof YearEndSettlementInput, "prepaidIncomeTax">;

const T = {
  ko: {
    sections: { basic: "급여·가족", card: "카드·현금 사용액 (연간)", credit: "세액공제 항목 (연간)", prepaid: "이미 낸 세금" },
    fields: {
      totalSalary: ["총급여 (원)", "연봉에서 식대 등 비과세를 뺀 금액. 원천징수영수증 '총급여' 칸."],
      dependents: ["본인 외 기본공제 가족 수", "연소득 100만원 이하인 배우자·부모·자녀 등."],
      elderly: ["그중 70세 이상", ""],
      disabled: ["그중 장애인", ""],
      children: ["자녀세액공제 대상 자녀 수 (8세 이상)", ""],
      creditCard: ["신용카드 (원)", ""],
      debitCash: ["체크카드·현금영수증 (원)", ""],
      traditionalMarket: ["전통시장 (원)", ""],
      publicTransit: ["대중교통 (원)", ""],
      pensionAccount: ["연금저축·IRP 납입액 (원)", ""],
      monthlyRentPaid: ["월세 낸 금액 (원)", "무주택 세대주, 총급여 8천만원 이하."],
      insurancePremium: ["보장성 보험료 (원)", ""],
      medical: ["의료비 (원)", ""],
      education: ["교육비 (원)", ""],
      donation: ["기부금 (원)", ""],
    } satisfies Record<Key, [string, string]>,
    prepaid: "올해 원천징수된 소득세 (원, 비우면 간이세액표로 추정)",
    error: "모든 값은 0 이상의 숫자로 입력해 주세요.",
    refund: "예상 환급액 (13월의 월급)",
    owe: "예상 추가 납부액",
    lines: {
      income: (s: string, d: string) => `근로소득금액 ${s} (근로소득공제 ${d})`,
      deductions: (p: string, n: string, h: string, c: string) => `인적공제 ${p} · 국민연금 ${n} · 건강·고용보험 ${h} · 카드 ${c}`,
      base: (b: string, c: string) => `과세표준 ${b} → 산출세액 ${c}`,
      credits: (v: string) => `세액공제 합계 −${v}`,
      chosenStandard: "특별공제 대신 표준세액공제(13만원)가 더 유리해 그쪽으로 계산했습니다.",
      determined: (t: string, l: string) => `결정세액 ${t} + 지방소득세 ${l}`,
      prepaid: (t: string, l: string, e: boolean) => `기납부세액 ${t} + 지방소득세 ${l}${e ? " (간이세액표 추정)" : ""}`,
    },
    tool: "연말정산 미리보기",
  },
  en: {
    sections: { basic: "Salary & family", card: "Card & cash spending (yearly)", credit: "Tax credit items (yearly)", prepaid: "Tax already withheld" },
    fields: {
      totalSalary: ["Total salary (₩)", "Annual pay minus non-taxable items such as meal allowance."],
      dependents: ["Dependents besides yourself", "Spouse, parents, children with income ≤ ₩1M."],
      elderly: ["Of them, aged 70+", ""],
      disabled: ["Of them, disabled", ""],
      children: ["Children eligible for the child credit (age 8+)", ""],
      creditCard: ["Credit card (₩)", ""],
      debitCash: ["Debit card & cash receipts (₩)", ""],
      traditionalMarket: ["Traditional markets (₩)", ""],
      publicTransit: ["Public transit (₩)", ""],
      pensionAccount: ["Pension savings / IRP contributions (₩)", ""],
      monthlyRentPaid: ["Monthly rent paid (₩)", "Homeless household head, salary ≤ ₩80M."],
      insurancePremium: ["Protection insurance premiums (₩)", ""],
      medical: ["Medical expenses (₩)", ""],
      education: ["Education expenses (₩)", ""],
      donation: ["Donations (₩)", ""],
    } satisfies Record<Key, [string, string]>,
    prepaid: "Income tax withheld this year (₩, leave blank to estimate)",
    error: "All values must be numbers of 0 or more.",
    refund: "Estimated refund",
    owe: "Estimated additional payment",
    lines: {
      income: (s: string, d: string) => `Earned income ${s} (earned income deduction ${d})`,
      deductions: (p: string, n: string, h: string, c: string) => `Personal ${p} · pension ${n} · health/employment ${h} · card ${c}`,
      base: (b: string, c: string) => `Tax base ${b} → computed tax ${c}`,
      credits: (v: string) => `Total tax credits −${v}`,
      chosenStandard: "The ₩130,000 standard credit beats itemizing, so it was used.",
      determined: (t: string, l: string) => `Final tax ${t} + local income tax ${l}`,
      prepaid: (t: string, l: string, e: boolean) => `Withheld ${t} + local ${l}${e ? " (estimated from the withholding table)" : ""}`,
    },
    tool: "Year-End Tax Settlement Preview",
  },
};

const GROUPS: { section: "basic" | "card" | "credit"; keys: Key[] }[] = [
  { section: "basic", keys: ["totalSalary", "dependents", "elderly", "disabled", "children"] },
  { section: "card", keys: ["creditCard", "debitCash", "traditionalMarket", "publicTransit"] },
  { section: "credit", keys: ["pensionAccount", "monthlyRentPaid", "insurancePremium", "medical", "education", "donation"] },
];

const DEFAULTS: Record<Key, string> = {
  totalSalary: "50000000",
  dependents: "0",
  elderly: "0",
  disabled: "0",
  children: "0",
  creditCard: "15000000",
  debitCash: "5000000",
  traditionalMarket: "0",
  publicTransit: "600000",
  pensionAccount: "0",
  monthlyRentPaid: "0",
  insurancePremium: "0",
  medical: "0",
  education: "0",
  donation: "0",
};

export default function Calculator({ rates, locale = "ko" }: { rates: YearEndSettlementRates; locale?: "ko" | "en" }) {
  const t = T[locale];
  const [values, setValues] = useState(DEFAULTS);
  const [prepaid, setPrepaid] = useState("");

  const parsed = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, num(v)])) as Record<Key, number>;
  const prepaidNum = num(prepaid);
  const errors =
    Object.values(parsed).some((x) => !Number.isFinite(x) || x < 0) || !Number.isFinite(prepaidNum) || prepaidNum < 0
      ? [t.error]
      : [];
  const r =
    errors.length === 0
      ? calculateYearEndSettlement({ ...parsed, prepaidIncomeTax: prepaid.trim() === "" ? null : prepaidNum }, rates)
      : null;
  const s = r?.scenario;
  const credits = s
    ? s.earnedIncomeTaxCredit + s.childCredit + s.pensionAccountCredit + s.insuranceCredit + s.medicalCredit +
      s.educationCredit + s.donationCredit + s.rentCredit + s.standardCredit
    : 0;
  const headline = r ? won(locale, Math.abs(r.balance)) : "";

  return (
    <CalcBox accent="orange">
      <FieldGrid>
        {GROUPS.map((g) => (
          <div key={g.section} className="contents">
            <SectionTitle>{t.sections[g.section]}</SectionTitle>
            {g.keys.map((k) => (
              <NumberField
                key={k}
                accent="orange"
                label={t.fields[k][0]}
                hint={t.fields[k][1] || undefined}
                value={values[k]}
                onChange={(v) => setValues((prev) => ({ ...prev, [k]: v }))}
              />
            ))}
          </div>
        ))}
        <SectionTitle>{t.sections.prepaid}</SectionTitle>
        <NumberField accent="orange" label={t.prepaid} value={prepaid} onChange={setPrepaid} wide />
      </FieldGrid>
      <ErrorList errors={errors} />
      {r && s && (
        <ResultArea accent="orange">
          <Headline caption={r.balance <= 0 ? t.refund : t.owe} value={headline} />
          <Lines>
            <li>{t.lines.income(won(locale, r.earnedIncome), won(locale, r.earnedIncomeDeduction))}</li>
            <li>
              {t.lines.deductions(
                won(locale, r.personalDeduction),
                won(locale, r.nationalPension),
                won(locale, r.chosen === "itemized" ? r.healthEmploymentPremium : 0),
                won(locale, r.cardDeduction),
              )}
            </li>
            <li>{t.lines.base(won(locale, s.taxBase), won(locale, s.computedTax))}</li>
            <li>{t.lines.credits(won(locale, credits))}</li>
            <li>{t.lines.determined(won(locale, s.determinedTax), won(locale, r.determinedLocalTax))}</li>
            <li>{t.lines.prepaid(won(locale, r.prepaidIncomeTax), won(locale, r.prepaidLocalTax), r.prepaidEstimated)}</li>
            {r.chosen === "standard" && <li>{t.lines.chosenStandard}</li>}
          </Lines>
          <div className="flex justify-center pt-2">
            <ResultShareCard
              toolName={t.tool}
              headline={`${r.balance <= 0 ? t.refund : t.owe} ${headline}`}
              accentColor={ACCENT_HEX.orange}
            />
          </div>
        </ResultArea>
      )}
    </CalcBox>
  );
}
