"use client";

import { useState } from "react";
import {
  calculateAnnualSalaryNetPay,
  type AnnualSalaryRates,
  type WithholdingRatio,
} from "@/lib/calculators/annual-salary-net-pay";

const inputClass =
  "rounded-xl border-2 border-zinc-200 px-3 py-2 focus:border-orange-400 focus:outline-none dark:border-white/20 dark:bg-transparent";

const MAX_ANNUAL_SALARY = 10_000_000_000; // 100억원, 입력 오류 방지용 상한

export default function Calculator({ rates }: { rates: AnnualSalaryRates }) {
  const [annualSalary, setAnnualSalary] = useState("40000000");
  const [monthlyNonTaxable, setMonthlyNonTaxable] = useState("200000");
  const [includesSeverance, setIncludesSeverance] = useState(false);
  const [familyCount, setFamilyCount] = useState("1");
  const [children, setChildren] = useState("0");
  const [ratio, setRatio] = useState<WithholdingRatio>(1);

  const salaryNum = Number(annualSalary);
  const nonTaxableNum = Number(monthlyNonTaxable);
  const familyNum = Number(familyCount);
  const childrenNum = Number(children);

  const errors: string[] = [];
  if (!Number.isFinite(salaryNum) || salaryNum <= 0) {
    errors.push("연봉은 0보다 큰 금액으로 입력해 주세요.");
  } else if (salaryNum > MAX_ANNUAL_SALARY) {
    errors.push("연봉은 100억원 이하로 입력해 주세요.");
  }
  if (!Number.isFinite(nonTaxableNum) || nonTaxableNum < 0) {
    errors.push("비과세액은 0 이상으로 입력해 주세요.");
  }
  if (!Number.isInteger(familyNum) || familyNum < 1 || familyNum > 20) {
    errors.push("공제대상가족 수는 본인을 포함해 1~20명으로 입력해 주세요.");
  }
  if (!Number.isInteger(childrenNum) || childrenNum < 0) {
    errors.push("자녀 수는 0 이상의 정수로 입력해 주세요.");
  } else if (Number.isInteger(familyNum) && childrenNum > familyNum - 1) {
    errors.push("8~20세 자녀 수는 공제대상가족 수(본인 제외)보다 많을 수 없습니다.");
  }

  const result =
    errors.length === 0
      ? calculateAnnualSalaryNetPay(
          {
            annualSalary: salaryNum,
            includesSeverance,
            monthlyNonTaxable: nonTaxableNum,
            familyCount: familyNum,
            childrenAged8to20: childrenNum,
            withholdingRatio: ratio,
          },
          rates,
        )
      : null;

  const won = (v: number) => `${v.toLocaleString()}원`;

  return (
    <div className="mt-8 rounded-2xl border-2 border-orange-100 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-zinc-900">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm">
          연봉 (원, 세전)
          <input
            type="number"
            inputMode="numeric"
            className={inputClass}
            value={annualSalary}
            onChange={(e) => setAnnualSalary(e.target.value)}
            min={0}
          />
          {salaryNum > 0 && Number.isFinite(salaryNum) && (
            <span className="text-xs text-zinc-500">{Math.round(salaryNum / 10000).toLocaleString()}만원</span>
          )}
        </label>
        <label className="flex flex-col gap-1 text-sm">
          월 비과세액 (원)
          <input
            type="number"
            inputMode="numeric"
            className={inputClass}
            value={monthlyNonTaxable}
            onChange={(e) => setMonthlyNonTaxable(e.target.value)}
            min={0}
          />
          <span className="text-xs text-zinc-500">식대는 월 20만원까지 비과세입니다. 없으면 0을 입력하세요.</span>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          공제대상가족 수 (본인 포함)
          <input
            type="number"
            inputMode="numeric"
            className={inputClass}
            value={familyCount}
            onChange={(e) => setFamilyCount(e.target.value)}
            min={1}
          />
          <span className="text-xs text-zinc-500">본인과 배우자도 각각 1명으로 셉니다. 1인 가구는 1.</span>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          그중 8세 이상 20세 이하 자녀 수
          <input
            type="number"
            inputMode="numeric"
            className={inputClass}
            value={children}
            onChange={(e) => setChildren(e.target.value)}
            min={0}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          원천징수 비율
          <select
            className={inputClass}
            value={ratio}
            onChange={(e) => setRatio(Number(e.target.value) as WithholdingRatio)}
          >
            <option value={0.8}>80% (매달 덜 떼고 연말정산 때 더 냄)</option>
            <option value={1}>100% (기본)</option>
            <option value={1.2}>120% (매달 더 떼고 연말정산 때 돌려받음)</option>
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={includesSeverance}
            onChange={(e) => setIncludesSeverance(e.target.checked)}
          />
          연봉에 퇴직금이 포함돼 있다 (연봉 ÷ 13)
        </label>
      </div>

      {errors.length > 0 && (
        <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-red-600 dark:text-red-400">
          {errors.map((err) => (
            <li key={err}>{err}</li>
          ))}
        </ul>
      )}

      {result && (
        <div className="mt-6 space-y-6 border-t-2 border-orange-100 pt-6 dark:border-white/10">
          <div>
            <p className="text-sm text-zinc-500">예상 월 실수령액</p>
            <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">{won(result.monthlyNetPay)}</p>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              연간 약 {won(result.annualNetPay)} (월 실수령액 × 12)
            </p>
          </div>

          <div>
            <p className="text-sm text-zinc-500">
              월 급여 {won(result.monthlyPay)} (과세 대상 {won(result.monthlyTaxablePay)})
            </p>
            <p className="mt-2 text-sm text-zinc-500">공제 합계</p>
            <p className="text-xl font-semibold">-{won(result.totalDeduction)}</p>
            <ul className="mt-2 space-y-0.5 text-sm text-zinc-600 dark:text-zinc-400">
              <li>국민연금: {won(result.nationalPension)}</li>
              <li>건강보험: {won(result.healthInsurance)}</li>
              <li>장기요양보험: {won(result.longTermCare)}</li>
              <li>고용보험: {won(result.employmentInsurance)}</li>
              <li>근로소득세: {won(result.incomeTax)}</li>
              <li>지방소득세: {won(result.localIncomeTax)}</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
