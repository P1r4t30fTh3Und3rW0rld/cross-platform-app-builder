import type { AlertTransaction, Currency, SourceChannel } from "./alertsApi";

function dateDaysAgo(days: number) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  const datePart = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  return { datePart, timestampMs: date.getTime() };
}

type DemoSeed = Omit<AlertTransaction, "externalId" | "date" | "timestampMs"> & { daysAgo: number };

const seeds: DemoSeed[] = [
  { daysAgo: 0, referenceId: "UPI94HFC28", sourceChannel: "notification", mergedFromChannels: ["sms", "notification"], bankOrApp: "Google Pay", accountLast4: "4821", cardOrRail: "UPI", amount: 986, currency: "INR", type: "expense", merchant: "Zepto", rawMerchant: "Zepto Fresh", balanceAfter: 18426, category: "Groceries", confidence: "high", note: "SMS + notification merged" },
  { daysAgo: 0, referenceId: "HDFC207148", sourceChannel: "notification", bankOrApp: "HDFC Bank", accountLast4: "4821", cardOrRail: "UPI", amount: 450, currency: "INR", type: "expense", merchant: "Swiggy", rawMerchant: "SWIGGY ORDER", balanceAfter: 17976, category: "Dining", confidence: "high" },
  { daysAgo: 1, referenceId: "ICIC328720", sourceChannel: "sms", bankOrApp: "ICICI Bank", accountLast4: "1186", cardOrRail: "Card", amount: 1280, currency: "INR", type: "expense", merchant: "Uber", rawMerchant: "UBER INDIA", balanceAfter: 32620, category: "Transport", confidence: "high" },
  { daysAgo: 2, referenceId: "AXIS559012", sourceChannel: "sms", bankOrApp: "Axis Bank", accountLast4: "4821", cardOrRail: "Bank", amount: 88000, currency: "INR", type: "income", merchant: "Axis Salary", rawMerchant: "SALARY CREDIT", balanceAfter: 101320, category: "Income", confidence: "high" },
  { daysAgo: 2, referenceId: "HDFC001850", sourceChannel: "notification", bankOrApp: "HDFC Bank", accountLast4: "4821", cardOrRail: "Card", amount: 12000, currency: "INR", type: "expense", isSelfTransfer: true, merchant: "Card payment", rawMerchant: "HDFC CREDIT CARD PAYMENT", balanceAfter: 89320, category: "Transfer", confidence: "high", note: "Own-account transfer" },
  { daysAgo: 3, referenceId: "GPAY112006", sourceChannel: "notification", bankOrApp: "Google Pay", accountLast4: "4821", cardOrRail: "UPI", amount: 720, currency: "INR", type: "expense", merchant: "Blinkit", rawMerchant: "BLINKIT", balanceAfter: 88600, category: "Groceries", confidence: "high" },
  { daysAgo: 5, referenceId: "ICIC884143", sourceChannel: "sms", bankOrApp: "ICICI Bank", accountLast4: "1186", cardOrRail: "Bank", amount: 22000, currency: "INR", type: "expense", merchant: "Home rent", rawMerchant: "RENT TRANSFER", balanceAfter: 10620, category: "Home", confidence: "medium" },
  { daysAgo: 7, referenceId: "GPAY019431", sourceChannel: "notification", bankOrApp: "Google Pay", accountLast4: "4821", cardOrRail: "UPI", amount: 1840, currency: "INR", type: "expense", merchant: "Local market", rawMerchant: "FRESH MARKET", balanceAfter: 8780, category: "Groceries", confidence: "medium" },
  { daysAgo: 9, referenceId: "CHS538118", sourceChannel: "sms", bankOrApp: "Chase", accountLast4: "7730", cardOrRail: "Card", amount: 18.42, currency: "USD", type: "expense", merchant: "Chipotle", rawMerchant: "CHIPOTLE 2842", balanceAfter: 2861.58, category: "Dining", confidence: "high" },
  { daysAgo: 12, referenceId: "MZ009441", sourceChannel: "notification", bankOrApp: "Monzo", accountLast4: "9012", cardOrRail: "Card", amount: 22.8, currency: "GBP", type: "expense", merchant: "Coffee & Co.", rawMerchant: "COFFEE AND CO", balanceAfter: 2148.1, category: "Dining", confidence: "high" },
  { daysAgo: 15, referenceId: "REV501728", sourceChannel: "notification", bankOrApp: "Revolut", accountLast4: "3405", cardOrRail: "Card", amount: 34.5, currency: "EUR", type: "expense", merchant: "Metro Market", rawMerchant: "METRO MARKET", balanceAfter: 2390.5, category: "Groceries", confidence: "high" },
  { daysAgo: 19, referenceId: "CHS139145", sourceChannel: "sms", bankOrApp: "Chase", accountLast4: "7730", cardOrRail: "Card", amount: 72.16, currency: "USD", type: "expense", merchant: "Target", rawMerchant: "TARGET T-1840", balanceAfter: 2789.42, category: "Shopping", confidence: "high" },
  { daysAgo: 24, referenceId: "WISE410939", sourceChannel: "notification", bankOrApp: "Wise", accountLast4: "8820", cardOrRail: "Bank", amount: 64, currency: "USD", type: "income", merchant: "Wise transfer", rawMerchant: "TRANSFER RECEIVED", balanceAfter: 2918, category: "Income", confidence: "high" },
  { daysAgo: 30, referenceId: "HDFC708542", sourceChannel: "sms", bankOrApp: "HDFC Bank", accountLast4: "4821", cardOrRail: "UPI", amount: 1590, currency: "INR", type: "expense", merchant: "Swiggy", rawMerchant: "SWIGGY ORDER", balanceAfter: 24510, category: "Dining", confidence: "high" },
  { daysAgo: 36, referenceId: "AXIS001927", sourceChannel: "sms", bankOrApp: "Axis Bank", accountLast4: "4821", cardOrRail: "Bank", amount: 86000, currency: "INR", type: "income", merchant: "Axis Salary", rawMerchant: "SALARY CREDIT", balanceAfter: 108210, category: "Income", confidence: "high" },
  { daysAgo: 43, referenceId: "GPAY254100", sourceChannel: "notification", bankOrApp: "Google Pay", accountLast4: "4821", cardOrRail: "UPI", amount: 1260, currency: "INR", type: "expense", merchant: "Zepto", rawMerchant: "ZEPTO MARKET", balanceAfter: 22210, category: "Groceries", confidence: "high" },
  { daysAgo: 51, referenceId: "CHS610390", sourceChannel: "sms", bankOrApp: "Chase", accountLast4: "7730", cardOrRail: "Card", amount: 12.64, currency: "USD", type: "expense", merchant: "Chipotle", rawMerchant: "CHIPOTLE 2842", balanceAfter: 2980.64, category: "Dining", confidence: "high" },
  { daysAgo: 59, referenceId: "MZ557721", sourceChannel: "notification", bankOrApp: "Monzo", accountLast4: "9012", cardOrRail: "Card", amount: 48.2, currency: "GBP", type: "expense", merchant: "City Grocer", rawMerchant: "CITY GROCER", balanceAfter: 2307.7, category: "Groceries", confidence: "high" },
  { daysAgo: 68, referenceId: "REV177440", sourceChannel: "notification", bankOrApp: "Revolut", accountLast4: "3405", cardOrRail: "Card", amount: 15.9, currency: "EUR", type: "expense", merchant: "Coffee House", rawMerchant: "COFFEE HOUSE", balanceAfter: 2511, category: "Dining", confidence: "high" },
  { daysAgo: 76, referenceId: "ICIC421050", sourceChannel: "sms", bankOrApp: "ICICI Bank", accountLast4: "1186", cardOrRail: "UPI", amount: 4300, currency: "INR", type: "expense", merchant: "Electricity bill", rawMerchant: "BESCOM BILL", balanceAfter: 18910, category: "Bills", confidence: "high" },
  { daysAgo: 88, referenceId: "AXIS421011", sourceChannel: "sms", bankOrApp: "Axis Bank", accountLast4: "4821", cardOrRail: "Bank", amount: 85500, currency: "INR", type: "income", merchant: "Axis Salary", rawMerchant: "SALARY CREDIT", balanceAfter: 102900, category: "Income", confidence: "high" },
  { daysAgo: 101, referenceId: "GPAY920338", sourceChannel: "notification", bankOrApp: "Google Pay", accountLast4: "4821", cardOrRail: "UPI", amount: 540, currency: "INR", type: "expense", merchant: "Blinkit", rawMerchant: "BLINKIT", balanceAfter: 25450, category: "Groceries", confidence: "high" },
  { daysAgo: 113, referenceId: "CHS280028", sourceChannel: "sms", bankOrApp: "Chase", accountLast4: "7730", cardOrRail: "Card", amount: 35.1, currency: "USD", type: "expense", merchant: "Target", rawMerchant: "TARGET T-1840", balanceAfter: 2921.2, category: "Shopping", confidence: "high" },
  { daysAgo: 127, referenceId: "WISE891144", sourceChannel: "notification", bankOrApp: "Wise", accountLast4: "8820", cardOrRail: "Bank", amount: 52, currency: "USD", type: "income", merchant: "Wise transfer", rawMerchant: "TRANSFER RECEIVED", balanceAfter: 3042, category: "Income", confidence: "high" },
  { daysAgo: 140, referenceId: "MZ413001", sourceChannel: "notification", bankOrApp: "Monzo", accountLast4: "9012", cardOrRail: "Card", amount: 18.6, currency: "GBP", type: "expense", merchant: "Coffee & Co.", rawMerchant: "COFFEE AND CO", balanceAfter: 2180.4, category: "Dining", confidence: "high" },
  { daysAgo: 154, referenceId: "REV197224", sourceChannel: "sms", bankOrApp: "Revolut", accountLast4: "3405", cardOrRail: "Card", amount: 89.2, currency: "EUR", type: "expense", merchant: "Metro Market", rawMerchant: "METRO MARKET", balanceAfter: 2456.3, category: "Groceries", confidence: "high" },
  { daysAgo: 170, referenceId: "AXIS094511", sourceChannel: "sms", bankOrApp: "Axis Bank", accountLast4: "4821", cardOrRail: "Bank", amount: 84000, currency: "INR", type: "income", merchant: "Axis Salary", rawMerchant: "SALARY CREDIT", balanceAfter: 99600, category: "Income", confidence: "high" },
];

export function createDemoTransactions(): AlertTransaction[] {
  return seeds.map((seed, index) => {
    const { daysAgo, ...transaction } = seed;
    const { datePart, timestampMs } = dateDaysAgo(daysAgo);
    return {
      ...transaction,
      externalId: `pulse-demo-${index + 1}`,
      date: datePart,
      timestampMs,
      sourceChannel: transaction.sourceChannel as SourceChannel,
    };
  });
}