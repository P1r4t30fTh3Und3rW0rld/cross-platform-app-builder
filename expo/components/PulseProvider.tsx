import AsyncStorage from "@react-native-async-storage/async-storage";
import { colorScheme } from "nativewind";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import {
  postAlerts,
  simulateIngest,
  type AlertInput,
  type AlertTransaction,
  type AlertsSchema,
  type Currency,
  type IngestResponse,
} from "@/lib/alertsApi";
import { getAlertsSchema } from "@/lib/alertsApi";
import { createDemoTransactions } from "@/lib/pulse-data";

export const APP_GROUPS = [
  { title: "India", apps: ["Google Pay", "PhonePe", "Paytm", "HDFC Bank", "ICICI Bank", "SBI", "Axis Bank", "Google Wallet", "Messages"] },
  { title: "International", apps: ["Chase", "Monzo", "Revolut", "Wise"] },
] as const;

export const CATEGORIES = ["Groceries", "Dining", "Transport", "Shopping", "Bills", "Home", "Income", "Uncategorized"] as const;

export interface AutoRule {
  id: string;
  keyword: string;
  category: string;
  rename: string;
  type: "expense" | "income";
}

export type BudgetTable = Record<Currency, Record<string, number>>;

const initialBudgets: BudgetTable = {
  INR: { Groceries: 12000, Dining: 9000, Transport: 5000, Shopping: 8000, Bills: 6000, Home: 20000 },
  USD: { Groceries: 450, Dining: 320, Transport: 180, Shopping: 250, Bills: 170, Home: 1600 },
  EUR: { Groceries: 400, Dining: 260, Transport: 140, Shopping: 220, Bills: 150, Home: 1350 },
  GBP: { Groceries: 350, Dining: 240, Transport: 140, Shopping: 210, Bills: 150, Home: 1250 },
  AED: { Groceries: 1500, Dining: 1100, Transport: 650, Shopping: 900, Bills: 600, Home: 5000 },
  SGD: { Groceries: 650, Dining: 450, Transport: 260, Shopping: 400, Bills: 230, Home: 2400 },
  CAD: { Groceries: 600, Dining: 420, Transport: 250, Shopping: 380, Bills: 240, Home: 2200 },
  AUD: { Groceries: 650, Dining: 460, Transport: 280, Shopping: 420, Bills: 250, Home: 2500 },
};

const initialRules: AutoRule[] = [
  { id: "rule-zepto", keyword: "zepto", category: "Groceries", rename: "Zepto", type: "expense" },
  { id: "rule-swiggy", keyword: "swiggy", category: "Dining", rename: "Swiggy", type: "expense" },
  { id: "rule-salary", keyword: "salary", category: "Income", rename: "Salary", type: "income" },
];

interface Settings {
  demoMode: boolean;
  baseUrl: string;
  currency: Currency;
  watchedApps: Record<string, boolean>;
  budgets: BudgetTable;
  rules: AutoRule[];
  darkMode: boolean;
}

const allApps = APP_GROUPS.flatMap((group) => group.apps);
const initialSettings: Settings = {
  demoMode: true,
  baseUrl: "",
  currency: "INR",
  watchedApps: Object.fromEntries(allApps.map((app) => [app, true])),
  budgets: initialBudgets,
  rules: initialRules,
  darkMode: false,
};

interface PulseContextValue extends Settings {
  transactions: AlertTransaction[];
  hasExampleData: boolean;
  captureStats: { captured: number; merged: number; ignored: number };
  token: string;
  schema?: AlertsSchema;
  setDemoMode: (value: boolean) => void;
  setBaseUrl: (value: string) => void;
  setCurrency: (value: Currency) => void;
  setToken: (value: string) => void;
  setDarkMode: (value: boolean) => void;
  toggleWatchedApp: (app: string, value: boolean) => void;
  setBudget: (currency: Currency, category: string, amount: number) => void;
  addRule: (rule: AutoRule) => void;
  applyRuleToExisting: (rule: AutoRule) => number;
  updateTransaction: (id: string, changes: Partial<AlertTransaction>) => void;
  clearExampleData: () => void;
  ingest: (alerts: AlertInput[]) => Promise<IngestResponse>;
  checkSchema: () => Promise<AlertsSchema>;
}

const PulseContext = createContext<PulseContextValue | null>(null);
const SETTINGS_KEY = "pulse.settings.v1";

function applyRules(row: AlertTransaction, rules: AutoRule[]): AlertTransaction {
  const source = `${row.merchant} ${row.rawMerchant} ${row.bankOrApp}`.toLowerCase();
  const rule = rules.find((item) => item.keyword.trim() && source.includes(item.keyword.toLowerCase().trim()));
  if (!rule) return row;
  return {
    ...row,
    category: rule.category,
    merchant: rule.rename.trim() || row.merchant,
    type: rule.type,
  };
}

export function PulseProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(initialSettings);
  const [transactions, setTransactions] = useState<AlertTransaction[]>(createDemoTransactions);
  const [hasExampleData, setHasExampleData] = useState(true);
  const [captureStats, setCaptureStats] = useState({ captured: 5, merged: 1, ignored: 3 });
  const [token, setToken] = useState("");
  const [schema, setSchema] = useState<AlertsSchema>();
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    void AsyncStorage.getItem(SETTINGS_KEY)
      .then((saved) => {
        if (!active || !saved) return;
        const parsed = JSON.parse(saved) as Partial<Settings>;
        setSettings((current) => ({
          ...current,
          ...parsed,
          watchedApps: { ...current.watchedApps, ...(parsed.watchedApps ?? {}) },
          budgets: { ...current.budgets, ...(parsed.budgets ?? {}) },
          rules: parsed.rules ?? current.rules,
        }));
        if (typeof parsed.darkMode === "boolean") colorScheme.set(parsed.darkMode ? "dark" : "light");
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setHydrated(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    void AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)).catch(() => undefined);
  }, [hydrated, settings]);

  const updateSetting = useCallback((changes: Partial<Settings>) => {
    setSettings((current) => ({ ...current, ...changes }));
  }, []);

  const setBudget = useCallback((currency: Currency, category: string, amount: number) => {
    setSettings((current) => ({
      ...current,
      budgets: {
        ...current.budgets,
        [currency]: { ...current.budgets[currency], [category]: Math.max(0, amount) },
      },
    }));
  }, []);

  const addRule = useCallback((rule: AutoRule) => {
    setSettings((current) => ({ ...current, rules: [rule, ...current.rules.filter((existing) => existing.id !== rule.id)] }));
  }, []);

  const applyRuleToExisting = useCallback((rule: AutoRule) => {
    const keyword = rule.keyword.toLowerCase().trim();
    if (!keyword) return 0;
    const changed = transactions.filter((row) => `${row.merchant} ${row.rawMerchant} ${row.bankOrApp}`.toLowerCase().includes(keyword)).length;
    setTransactions((current) => current.map((row) => {
      const source = `${row.merchant} ${row.rawMerchant} ${row.bankOrApp}`.toLowerCase();
      if (!source.includes(keyword)) return row;
      return applyRules(row, [rule]);
    }));
    return changed;
  }, [transactions]);

  const updateTransaction = useCallback((id: string, changes: Partial<AlertTransaction>) => {
    setTransactions((current) => current.map((row) => row.externalId === id ? { ...row, ...changes } : row));
  }, []);

  const ingest = useCallback(async (alerts: AlertInput[]) => {
    const result = settings.demoMode
      ? simulateIngest(alerts)
      : await postAlerts(settings.baseUrl, token, alerts);
    const cooked = result.transactions.map((row) => applyRules(row, settings.rules));
    if (cooked.length) {
      setTransactions((current) => {
        const ids = new Set(current.map((row) => row.externalId));
        return [...cooked.filter((row) => !ids.has(row.externalId)), ...current];
      });
      setHasExampleData(false);
    }
    setCaptureStats((current) => ({
      captured: current.captured + result.acceptedCount,
      merged: current.merged + result.mergedDuplicates,
      ignored: current.ignored + result.skippedCount,
    }));
    return { ...result, transactions: cooked };
  }, [settings.baseUrl, settings.demoMode, settings.rules, token]);

  const checkSchema = useCallback(async () => {
    const result = await getAlertsSchema(settings.baseUrl);
    setSchema(result);
    return result;
  }, [settings.baseUrl]);

  const value = useMemo<PulseContextValue>(() => ({
    ...settings,
    transactions,
    hasExampleData,
    captureStats,
    token,
    schema,
    setDemoMode: (value) => updateSetting({ demoMode: value }),
    setBaseUrl: (value) => updateSetting({ baseUrl: value }),
    setCurrency: (value) => updateSetting({ currency: value }),
    setToken,
    setDarkMode: (value) => {
      colorScheme.set(value ? "dark" : "light");
      updateSetting({ darkMode: value });
    },
    toggleWatchedApp: (app, value) => updateSetting({ watchedApps: { ...settings.watchedApps, [app]: value } }),
    setBudget,
    addRule,
    applyRuleToExisting,
    updateTransaction,
    clearExampleData: () => {
      setTransactions([]);
      setHasExampleData(false);
      setCaptureStats({ captured: 0, merged: 0, ignored: 0 });
    },
    ingest,
    checkSchema,
  }), [settings, transactions, hasExampleData, captureStats, token, schema, updateSetting, setBudget, addRule, applyRuleToExisting, updateTransaction, ingest, checkSchema]);

  return <PulseContext.Provider value={value}>{children}</PulseContext.Provider>;
}

export function usePulse() {
  const value = useContext(PulseContext);
  if (!value) throw new Error("PulseProvider is missing from this screen.");
  return value;
}