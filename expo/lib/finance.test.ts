import { describe, expect, it } from "bun:test";

import type { AlertTransaction } from "./alertsApi";
import { simulateIngest } from "./alertsApi";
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

describe("alert noise filtering and duplicate merging", () => {
  it("merges matching SMS and notification alerts and records both channels", () => {
    const body = "INR 450 debited via UPI to Swiggy. UTR 8412097763.";
    const result = simulateIngest([
      { id: "sms-1", sourceChannel: "sms", sender: "HDFC Bank", body, timestamp: "2026-12-01T10:00:00Z" },
      { id: "push-1", sourceChannel: "notification", title: "HDFC Bank", body, timestamp: "2026-12-01T10:00:00Z" },
    ]);
    expect(result.acceptedCount).toBe(1);
    expect(result.mergedDuplicates).toBe(1);
    expect(result.transactions[0]?.mergedFromChannels).toEqual(["sms", "notification"]);
    expect(result.transactions[0]?.date).toBe("2026-12-01");
  });

  it("skips OTP and promotion messages without creating transactions", () => {
    const result = simulateIngest([
      { sourceChannel: "sms", body: "Your OTP is 778899. Do not share this verification code." },
      { sourceChannel: "notification", body: "Limited time offer: save 20% today!" },
    ]);
    expect(result.skippedCount).toBe(2);
    expect(result.skipReasons).toEqual({ otp: 1, promo: 1 });
    expect(result.transactions).toHaveLength(0);
  });
});