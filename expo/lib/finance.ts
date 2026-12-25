import type { AlertTransaction, Currency } from "./alertsApi";

function rounded(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function sumIncome(rows: AlertTransaction[], currency: Currency): number {
  return rounded(rows.reduce((total, row) => total + (row.currency === currency && row.type === "income" && !row.isSelfTransfer ? row.amount : 0), 0));
}

export function sumSpending(rows: AlertTransaction[], currency: Currency): number {
  return rounded(rows.reduce((total, row) => total + (row.currency === currency && row.type === "expense" && !row.isSelfTransfer ? row.amount : 0), 0));
}

export function netSaved(rows: AlertTransaction[], currency: Currency): number {
  return rounded(sumIncome(rows, currency) - sumSpending(rows, currency));
}

export function safeToSpendDaily(monthlyBudget: number, monthSpending: number, daysRemaining: number): number {
  if (daysRemaining <= 0) return 0;
  return rounded(Math.max(0, monthlyBudget - monthSpending) / daysRemaining);
}

export interface TrendMonth {
  label: string;
  income: number;
  spending: number;
}

const trendByCurrency: Record<Currency, { income: number[]; spending: number[] }> = {
  INR: { income: [82000, 84500, 0, 85000, 88000, 88000], spending: [42600, 38900, 41400, 40100, 44900, 33700] },
  USD: { income: [5200, 5300, 0, 5500, 5600, 5600], spending: [2980, 2740, 2860, 2670, 3020, 2190] },
  EUR: { income: [4300, 4400, 0, 4500, 4600, 4600], spending: [2380, 2190, 2290, 2210, 2460, 1780] },
  GBP: { income: [3800, 3900, 0, 4000, 4100, 4100], spending: [2150, 1970, 2050, 1980, 2230, 1560] },
  AED: { income: [15000, 15500, 0, 15800, 16000, 16000], spending: [8400, 7900, 8100, 7800, 8500, 6100] },
  SGD: { income: [6800, 7000, 0, 7200, 7400, 7400], spending: [3600, 3350, 3500, 3290, 3720, 2640] },
  CAD: { income: [6400, 6500, 0, 6700, 6800, 6800], spending: [3500, 3220, 3400, 3180, 3640, 2520] },
  AUD: { income: [7000, 7150, 0, 7300, 7500, 7500], spending: [3900, 3540, 3740, 3510, 4010, 2770] },
};

export function sixMonthTrend(currency: Currency, now = new Date()): TrendMonth[] {
  const values = trendByCurrency[currency];
  return Array.from({ length: 6 }, (_, index) => {
    const offset = 5 - index;
    const month = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    const label = month.toLocaleDateString("en-US", { month: "short" });
    return { label, income: values.income[index] ?? 0, spending: values.spending[index] ?? 0 };
  });
}