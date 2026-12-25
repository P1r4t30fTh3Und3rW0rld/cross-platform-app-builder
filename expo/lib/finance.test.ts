import { describe, expect, it } from "bun:test";

import type { AlertTransaction } from "./alertsApi";
import { netSaved, safeToSpendDaily, sumIncome, sumSpending } from "./finance";

const rows: AlertTransaction[] = [
  { externalId: "inr-pay", sourceChannel: "notification", bankOrApp: "Axis Bank", cardOrRail: "Bank", date: "2026-12-01", amount: 80000, currency: "INR", type: "income", merchant: "Salary", rawMerchant: "Salary", category: "Income", confidence: "high" },
  { externalId: "inr-shop", sourceChannel: "sms", bankOrApp: "HDFC Bank", cardOrRail: "UPI", date: "2026-12-01", amount: 1200, currency: "INR", type: "expense", merchant: "Groceries", rawMerchant: "Groceries", category: "Groceries", confidence: "high" },
  { externalId: "transfer", sourceChannel: "sms", bankOrApp: "ICICI Bank", cardOrRail: "Card", date: "2026-12-01", amount: 9000, currency: "INR", type: "expense", isSelfTransfer: true, merchant: "Card payment", rawMerchant: "Card payment", category: "Transfer", confidence: "high" },
  { externalId: "usd-shop", sourceChannel: "notification", bankOrApp: "Chase", cardOrRail: "Card", date: "2026-12-01", amount: 42, currency: "USD", type: "expense", merchant: "Chipotle", rawMerchant: "Chipotle", category: "Dining", confidence: "high" },
];

describe("currency-safe finance totals", () => {
  it("keeps income and spending totals in the selected currency", () => {
    expect(sumIncome(rows, "INR")).toBe(80000);
    expect(sumSpending(rows, "INR")).toBe(1200);
    expect(sumSpending(rows, "USD")).toBe(42);
  });

  it("excludes self-transfers from spending and net savings", () => {
    expect(sumSpending(rows, "INR")).toBe(1200);
    expect(netSaved(rows, "INR")).toBe(78800);
  });

  it("never suggests spending beyond the remaining monthly budget", () => {
    expect(safeToSpendDaily(30000, 12000, 9)).toBe(2000);
    expect(safeToSpendDaily(1000, 1200, 9)).toBe(0);
  });
});