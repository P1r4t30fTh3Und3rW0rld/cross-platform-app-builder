export type SourceChannel = "notification" | "sms";
export type Currency = "INR" | "USD" | "EUR" | "GBP" | "AED" | "SGD" | "CAD" | "AUD";
export type CardOrRail = "UPI" | "Card" | "Bank" | "Wallet" | "Cash" | "Unknown";
export type TransactionType = "expense" | "income";

export interface AlertInput {
  id?: string;
  sourceChannel: SourceChannel;
  packageName?: string;
  sender?: string;
  title?: string;
  body: string;
  timestamp?: number | string;
}

export interface AlertTransaction {
  externalId: string;
  referenceId?: string;
  sourceChannel: SourceChannel;
  mergedFromChannels?: SourceChannel[];
  bankOrApp: string;
  accountLast4?: string;
  cardOrRail: CardOrRail;
  date: string;
  timestampMs?: number;
  amount: number;
  currency: Currency;
  type: TransactionType;
  isRefund?: boolean;
  isSelfTransfer?: boolean;
  merchant: string;
  rawMerchant: string;
  balanceAfter?: number;
  category: string;
  confidence: "high" | "medium" | "low";
  note?: string;
}

export interface IngestResponse {
  totalReceived: number;
  acceptedCount: number;
  skippedCount: number;
  mergedDuplicates: number;
  skipReasons: Record<string, number>;
  transactions: AlertTransaction[];
}

export interface AlertsSchema {
  endpoint: string;
  method: string;
  authProtected: boolean;
  channels: SourceChannel[];
  supportedCurrencies: Currency[];
  payloadExample: { alerts: AlertInput[] };
}

function normalizedBaseUrl(baseUrl: string) {
  return baseUrl.trim().replace(/\/+$/, "");
}

function explainHttpFailure(status: number) {
  if (status === 401 || status === 403) return "The ingest token was not accepted.";
  if (status === 404) return "The alert endpoint was not found at that address.";
  return "The alert service could not complete that request.";
}

export async function postAlerts(
  baseUrl: string,
  token: string,
  alerts: AlertInput[],
): Promise<IngestResponse> {
  const root = normalizedBaseUrl(baseUrl);
  if (!root) throw new Error("Add an API base URL before sending alerts.");
  const response = await fetch(`${root}/api/alerts/ingest`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...(token.trim() ? { "x-ingest-token": token.trim() } : {}),
    },
    body: JSON.stringify({ alerts }),
  });
  if (!response.ok) throw new Error(explainHttpFailure(response.status));
  return (await response.json()) as IngestResponse;
}

export async function getAlertsSchema(baseUrl: string): Promise<AlertsSchema> {
  const root = normalizedBaseUrl(baseUrl);
  if (!root) throw new Error("Add an API base URL before checking the connection.");
  const response = await fetch(`${root}/api/alerts/schema`);
  if (!response.ok) throw new Error(explainHttpFailure(response.status));
  return (await response.json()) as AlertsSchema;
}

const noisePatterns: Array<[RegExp, string]> = [
  [/\botp\b|one[- ]time password|verification code/i, "otp"],
  [/failed|declined|unsuccessful|reversed/i, "failed"],
  [/promo|offer|coupon|cashback offer|sale/i, "promo"],
  [/collect request|request to pay|pay request/i, "collect_request"],
  [/reminder|due date|payment due/i, "reminder"],
  [/available balance|balance is|bal\b|mini statement/i, "balance_only"],
];

function findNoiseReason(body: string) {
  return noisePatterns.find(([pattern]) => pattern.test(body))?.[1];
}

function detectCurrency(text: string): Currency {
  const upper = text.toUpperCase();
  if (upper.includes("AED") || text.includes("د.إ")) return "AED";
  if (upper.includes("SGD") || text.includes("S$")) return "SGD";
  if (upper.includes("CAD") || text.includes("C$")) return "CAD";
  if (upper.includes("AUD") || text.includes("A$")) return "AUD";
  if (upper.includes("GBP") || text.includes("£")) return "GBP";
  if (upper.includes("EUR") || text.includes("€")) return "EUR";
  if (upper.includes("USD") || text.includes("$")) return "USD";
  return "INR";
}

function detectAmount(body: string): number | undefined {
  const match = body.match(/(?:₹|Rs\.?|INR|USD|EUR|GBP|AED|SGD|CAD|AUD|\$|€|£)?\s*([0-9][0-9,]*(?:\.\d{1,2})?)/i);
  if (!match?.[1]) return undefined;
  const amount = Number(match[1].replace(/,/g, ""));
  return Number.isFinite(amount) && amount > 0 ? amount : undefined;
}

function detectMerchant(alert: AlertInput) {
  const candidates = ["Zepto", "Swiggy", "Blinkit", "Chipotle", "Uber", "Amazon", "Target", "Starbucks"];
  const match = candidates.find((candidate) => alert.body.toLowerCase().includes(candidate.toLowerCase()));
  if (match) return match;
  const capture = alert.body.match(/\b(?:at|to|from)\s+([A-Za-z][A-Za-z '&.-]{1,28})/i)?.[1]?.trim();
  return capture || alert.sender || alert.title || "Card purchase";
}

function detectApp(alert: AlertInput) {
  const source = `${alert.packageName ?? ""} ${alert.sender ?? ""} ${alert.title ?? ""}`.toLowerCase();
  if (source.includes("hdfc")) return "HDFC Bank";
  if (source.includes("icici")) return "ICICI Bank";
  if (source.includes("axis")) return "Axis Bank";
  if (source.includes("chase")) return "Chase";
  if (source.includes("monzo")) return "Monzo";
  if (source.includes("revolut")) return "Revolut";
  if (source.includes("gpay") || source.includes("google pay")) return "Google Pay";
  return alert.sender || alert.title || "Bank alert";
}

function detectRail(text: string): CardOrRail {
  const lower = text.toLowerCase();
  if (/upi|gpay|google pay|phonepe|paytm/.test(lower)) return "UPI";
  if (/card|visa|mastercard|amex/.test(lower)) return "Card";
  if (/wallet/.test(lower)) return "Wallet";
  if (/cash/.test(lower)) return "Cash";
  if (/bank|salary|credited|debited|account/.test(lower)) return "Bank";
  return "Unknown";
}

function detectCategory(merchant: string): string {
  const value = merchant.toLowerCase();
  if (/zepto|blinkit|grocery|market/.test(value)) return "Groceries";
  if (/swiggy|chipotle|starbucks|restaurant|food/.test(value)) return "Dining";
  if (/uber|lyft|transport|metro/.test(value)) return "Transport";
  if (/salary|payroll/.test(value)) return "Income";
  if (/amazon|target|shopping/.test(value)) return "Shopping";
  return "Uncategorized";
}

function parseAlertDate(timestamp: number | string | undefined) {
  const parsed = typeof timestamp === "number"
    ? new Date(timestamp)
    : typeof timestamp === "string" && /^\d+$/.test(timestamp)
      ? new Date(Number(timestamp))
      : timestamp
        ? new Date(timestamp)
        : new Date();
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

export function simulateIngest(alerts: AlertInput[]): IngestResponse {
  const transactions: AlertTransaction[] = [];
  const skipReasons: Record<string, number> = {};
  const byBody = new Map<string, number>();
  let skippedCount = 0;
  let mergedDuplicates = 0;

  alerts.forEach((alert, index) => {
    const reason = findNoiseReason(alert.body);
    if (reason) {
      skippedCount += 1;
      skipReasons[reason] = (skipReasons[reason] ?? 0) + 1;
      return;
    }
    const bodyKey = alert.body.toLowerCase().replace(/\s+/g, " ").trim();
    const duplicateIndex = byBody.get(bodyKey);
    if (duplicateIndex !== undefined && transactions[duplicateIndex]) {
      const current = transactions[duplicateIndex];
      current.mergedFromChannels = Array.from(new Set([...(current.mergedFromChannels ?? [current.sourceChannel]), alert.sourceChannel]));
      mergedDuplicates += 1;
      return;
    }

    const amount = detectAmount(alert.body);
    if (!amount) {
      skippedCount += 1;
      skipReasons.parse_failed = (skipReasons.parse_failed ?? 0) + 1;
      return;
    }
    const merchant = detectMerchant(alert);
    const text = `${alert.body} ${alert.sender ?? ""} ${alert.title ?? ""}`;
    const date = parseAlertDate(alert.timestamp);
    const day = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    const transaction: AlertTransaction = {
      externalId: alert.id ?? `demo-${Date.now()}-${index}`,
      sourceChannel: alert.sourceChannel,
      bankOrApp: detectApp(alert),
      cardOrRail: detectRail(text),
      date: day,
      timestampMs: date.getTime(),
      amount,
      currency: detectCurrency(alert.body),
      type: /credited|received|salary|deposit|refund/i.test(alert.body) ? "income" : "expense",
      isRefund: /refund/i.test(alert.body),
      merchant,
      rawMerchant: merchant,
      category: detectCategory(merchant),
      confidence: "medium",
      referenceId: alert.body.match(/(?:UTR|ref(?:erence)?\.?\s*(?:no|id)?)[\s:#-]*([A-Z0-9-]{6,})/i)?.[1],
      accountLast4: alert.body.match(/(?:\*{2,}|x{2,}|ending\s+in\s+)(\d{4})/i)?.[1],
    };
    byBody.set(bodyKey, transactions.length);
    transactions.push(transaction);
  });

  return {
    totalReceived: alerts.length,
    acceptedCount: transactions.length,
    skippedCount,
    mergedDuplicates,
    skipReasons,
    transactions,
  };
}