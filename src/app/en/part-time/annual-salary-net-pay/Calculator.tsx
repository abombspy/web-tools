"use client";

import { useState } from "react";
import {
  calculateAnnualSalaryNetPay,
  type AnnualSalaryRates,
  type WithholdingRatio,
} from "@/lib/calculators/annual-salary-net-pay";

const inputClass =
  "rounded-xl border-2 border-zinc-200 px-3 py-2 focus:border-orange-400 focus:outline-none dark:border-white/20 dark:bg-transparent";

const MAX_ANNUAL_SALARY = 10_000_000_000; // ₩10B, guards against typos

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
    errors.push("Enter an annual salary greater than 0.");
  } else if (salaryNum > MAX_ANNUAL_SALARY) {
    errors.push("Enter an annual salary of ₩10 billion or less.");
  }
  if (!Number.isFinite(nonTaxableNum) || nonTaxableNum < 0) {
    errors.push("Non-taxable allowance must be 0 or more.");
  }
  if (!Number.isInteger(familyNum) || familyNum < 1 || familyNum > 20) {
    errors.push("Number of dependents must be 1–20, including yourself.");
  }
  if (!Number.isInteger(childrenNum) || childrenNum < 0) {
    errors.push("Number of children must be a whole number of 0 or more.");
  } else if (Number.isInteger(familyNum) && childrenNum > familyNum - 1) {
    errors.push("Children aged 8–20 can’t exceed your number of dependents (excluding yourself).");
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

  const won = (v: number) => `₩${v.toLocaleString()}`;

  return (
    <div className="mt-8 rounded-2xl border-2 border-orange-100 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-zinc-900">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm">
          Annual salary (₩, gross)
          <input
            type="number"
            inputMode="numeric"
            className={inputClass}
            value={annualSalary}
            onChange={(e) => setAnnualSalary(e.target.value)}
            min={0}
          />
          {salaryNum > 0 && Number.isFinite(salaryNum) && (
            <span className="text-xs text-zinc-500">₩{(salaryNum / 1_000_000).toLocaleString(undefined, { maximumFractionDigits: 1 })}M</span>
          )}
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Monthly non-taxable allowance (₩)
          <input
            type="number"
            inputMode="numeric"
            className={inputClass}
            value={monthlyNonTaxable}
            onChange={(e) => setMonthlyNonTaxable(e.target.value)}
            min={0}
          />
          <span className="text-xs text-zinc-500">Meal allowances up to ₩200,000/month are non-taxable. Enter 0 if none.</span>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Number of dependents (including you)
          <input
            type="number"
            inputMode="numeric"
            className={inputClass}
            value={familyCount}
            onChange={(e) => setFamilyCount(e.target.value)}
            min={1}
          />
          <span className="text-xs text-zinc-500">You and your spouse each count as one. Living alone = 1.</span>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Of whom, children aged 8–20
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
          Withholding ratio
          <select
            className={inputClass}
            value={ratio}
            onChange={(e) => setRatio(Number(e.target.value) as WithholdingRatio)}
          >
            <option value={0.8}>80% (less each month, may owe at year-end)</option>
            <option value={1}>100% (default)</option>
            <option value={1.2}>120% (more each month, refund at year-end)</option>
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={includesSeverance}
            onChange={(e) => setIncludesSeverance(e.target.checked)}
          />
          My salary includes severance pay (salary ÷ 13)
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
            <p className="text-sm text-zinc-500">Estimated monthly take-home pay</p>
            <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">{won(result.monthlyNetPay)}</p>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              About {won(result.annualNetPay)} a year (monthly × 12)
            </p>
          </div>

          <div>
            <p className="text-sm text-zinc-500">
              Monthly pay {won(result.monthlyPay)} (taxable {won(result.monthlyTaxablePay)})
            </p>
            <p className="mt-2 text-sm text-zinc-500">Total deductions</p>
            <p className="text-xl font-semibold">-{won(result.totalDeduction)}</p>
            <ul className="mt-2 space-y-0.5 text-sm text-zinc-600 dark:text-zinc-400">
              <li>National Pension: {won(result.nationalPension)}</li>
              <li>Health Insurance: {won(result.healthInsurance)}</li>
              <li>Long-Term Care: {won(result.longTermCare)}</li>
              <li>Employment Insurance: {won(result.employmentInsurance)}</li>
              <li>Earned income tax: {won(result.incomeTax)}</li>
              <li>Local income tax: {won(result.localIncomeTax)}</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
