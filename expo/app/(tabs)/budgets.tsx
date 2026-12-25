import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View } from "react-native";
import { SymbolView } from "expo-symbols";

import { ActionButton } from "@/components/ActionButton";
import { PulseText } from "@/components/PulseText";
import { ScreenHeading } from "@/components/ScreenHeading";
import { SectionTitle } from "@/components/SectionTitle";
import { CATEGORIES, type AutoRule, usePulse } from "@/components/PulseProvider";
import { usePulseContentPadding } from "@/components/usePulseContentPadding";
import type { Currency } from "@/lib/alertsApi";
import { formatMoney } from "@/lib/format";
import { sumSpending } from "@/lib/finance";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

const currencies: Currency[] = ["INR", "USD", "EUR", "GBP"];

export default function BudgetsScreen() {
  const pulse = usePulse();
  const colors = useThemeColors();
  const contentPadding = usePulseContentPadding();
  const [currency, setCurrency] = useState<Currency>(pulse.currency);
  const monthKey = new Date().toISOString().slice(0, 7);
  const monthRows = pulse.transactions.filter((row) => row.currency === currency && row.date.startsWith(monthKey));
  const [keyword, setKeyword] = useState("");
  const [rename, setRename] = useState("");
  const [category, setCategory] = useState("Groceries");
  const [type, setType] = useState<"expense" | "income">("expense");
  const [notice, setNotice] = useState("");

  const cycleCategory = () => {
    const index = CATEGORIES.indexOf(category as (typeof CATEGORIES)[number]);
    setCategory(CATEGORIES[(index + 1) % CATEGORIES.length] ?? "Groceries");
  };

  const saveRule = () => {
    const cleanKeyword = keyword.trim();
    if (!cleanKeyword) {
      setNotice("Add a keyword before saving this rule.");
      return;
    }
    const rule: AutoRule = {
      id: `rule-${Date.now()}`,
      keyword: cleanKeyword,
      category,
      rename: rename.trim(),
      type,
    };
    pulse.addRule(rule);
    const changed = pulse.applyRuleToExisting(rule);
    setNotice(changed ? `Rule saved and applied to ${changed} transactions.` : "Rule saved for new alerts.");
    setKeyword("");
    setRename("");
  };

  return (
    <KeyboardAvoidingView className="flex-1 bg-background" behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView contentContainerStyle={contentPadding} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <ScreenHeading title="Rules & budgets" detail="Shape categories and monthly limits" />
        <View className="mb-1 flex-row gap-2">
          {currencies.map((option) => {
            const selected = currency === option;
            return (
              <Pressable key={option} accessibilityRole="radio" accessibilityState={{ selected }} onPress={() => setCurrency(option)} className={`min-h-[44px] min-w-[54px] items-center justify-center rounded-control px-2 active:bg-secondary ${selected ? "bg-primary" : "bg-muted"}`}>
                <PulseText face="mono" weight={selected ? "medium" : "regular"} className={selected ? "text-[12px] text-primary-foreground" : "text-[12px] text-foreground"}>{option}</PulseText>
              </Pressable>
            );
          })}
        </View>

        <SectionTitle title={`${new Date().toLocaleDateString("en-US", { month: "long" })} budgets`} />
        <View>
          {Object.entries(pulse.budgets[currency] ?? {}).map(([name, amount], index, entries) => {
            const spent = monthRows.filter((row) => row.type === "expense" && !row.isSelfTransfer && row.category === name).reduce((total, row) => total + row.amount, 0);
            const ratio = spent / Math.max(1, amount);
            const bar = ratio >= 1 ? colors.overBudget : ratio >= 0.8 ? colors.warning : colors.primary;
            return (
              <BudgetEditorRow
                key={`${currency}-${name}`}
                name={name}
                spent={spent}
                amount={amount}
                ratio={ratio}
                barColor={bar}
                currency={currency}
                showDivider={index < entries.length - 1}
                onSave={(value) => pulse.setBudget(currency, name, value)}
              />
            );
          })}
        </View>

        <SectionTitle title="Auto-categorization rules" />
        <View className="gap-4">
          <View className="gap-2">
            <PulseText className="text-[12px] text-muted-foreground">When alert contains</PulseText>
            <TextInput value={keyword} onChangeText={setKeyword} placeholder="e.g. coffee" placeholderTextColor={colors.mutedForeground} autoCapitalize="none" className="min-h-[48px] rounded-control border border-border bg-card px-4 text-[14px] text-foreground" style={{ fontFamily: "PlusJakartaSans_400Regular" }} />
          </View>
          <View className="flex-row gap-3">
            <View className="flex-1 gap-2">
              <PulseText className="text-[12px] text-muted-foreground">Category</PulseText>
              <Pressable accessibilityRole="button" accessibilityLabel={`Category ${category}. Tap to change.`} onPress={cycleCategory} className="min-h-[48px] flex-row items-center justify-between gap-2 rounded-control border border-border bg-card px-3 active:bg-secondary">
                <PulseText className="flex-1 text-[13px] text-foreground">{category}</PulseText>
                <SymbolView {...symbolProps("chevron.down")} size={15} tintColor={colors.mutedForeground} />
              </Pressable>
            </View>
            <View className="flex-1 gap-2">
              <PulseText className="text-[12px] text-muted-foreground">Transaction type</PulseText>
              <Pressable accessibilityRole="button" accessibilityLabel={`Type ${type}. Tap to change.`} onPress={() => setType((current) => current === "expense" ? "income" : "expense")} className="min-h-[48px] items-center justify-center rounded-control border border-border bg-card px-3 active:bg-secondary">
                <PulseText className="text-[13px] text-foreground">{type === "expense" ? "Expense" : "Income"}</PulseText>
              </Pressable>
            </View>
          </View>
          <View className="gap-2">
            <PulseText className="text-[12px] text-muted-foreground">Rename as (optional)</PulseText>
            <TextInput value={rename} onChangeText={setRename} placeholder="Keep the merchant name" placeholderTextColor={colors.mutedForeground} className="min-h-[48px] rounded-control border border-border bg-card px-4 text-[14px] text-foreground" style={{ fontFamily: "PlusJakartaSans_400Regular" }} />
          </View>
          <ActionButton label="Add rule & apply to existing" onPress={saveRule} />
          {notice ? <PulseText className="text-[12px] text-muted-foreground">{notice}</PulseText> : null}
        </View>

        <SectionTitle title="Saved rules" />
        <View>
          {pulse.rules.map((rule, index) => (
            <View key={rule.id} className={`min-h-[70px] justify-center gap-1 py-3 ${index < pulse.rules.length - 1 ? "border-b-hairline border-border" : ""}`}>
              <View className="flex-row items-center justify-between gap-2">
                <PulseText weight="semibold" className="flex-1 text-[14px] text-foreground">{rule.keyword}</PulseText>
                <PulseText className="text-[12px] text-primary">{rule.category}</PulseText>
              </View>
              <PulseText className="text-[11px] text-muted-foreground">{rule.type}{rule.rename ? ` · shown as ${rule.rename}` : " · merchant name unchanged"}</PulseText>
            </View>
          ))}
        </View>
        <View className="mt-8 flex-row items-start gap-3 rounded-control bg-muted p-4">
          <SymbolView {...symbolProps("info.circle")} size={18} tintColor={colors.primary} />
          <PulseText className="flex-1 text-[12px] leading-5 text-muted-foreground">A rule you add also updates matching transactions on this device. Existing backend records are unchanged.</PulseText>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function BudgetEditorRow({ name, spent, amount, ratio, barColor, currency, showDivider, onSave }: {
  name: string;
  spent: number;
  amount: number;
  ratio: number;
  barColor: string;
  currency: Currency;
  showDivider: boolean;
  onSave: (value: number) => void;
}) {
  const colors = useThemeColors();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(String(amount));

  const commit = () => {
    const value = Number(draft.replace(/,/g, ""));
    if (Number.isFinite(value) && value >= 0) {
      onSave(value);
      setEditing(false);
    }
  };

  return (
    <View className={`gap-2 py-4 ${showDivider ? "border-b-hairline border-border" : ""}`}>
      <View className="flex-row items-center justify-between gap-3">
        <View className="flex-1 gap-1">
          <PulseText weight="medium" className="text-[14px] text-foreground">{name}</PulseText>
          <PulseText face="mono" className="text-[10px] text-muted-foreground">{formatMoney(spent, currency)} spent</PulseText>
        </View>
        {editing ? (
          <View className="flex-row items-center gap-1">
            <TextInput value={draft} onChangeText={setDraft} keyboardType="decimal-pad" accessibilityLabel={`${name} monthly budget amount`} className="min-h-[44px] w-[100px] rounded-control border border-border bg-card px-2 text-right text-[13px] text-foreground" style={{ fontFamily: "IBMPlexMono_400Regular" }} />
            <Pressable accessibilityRole="button" accessibilityLabel={`Save ${name} budget`} onPress={commit} className="min-h-[44px] min-w-[44px] items-center justify-center rounded-control active:bg-secondary">
              <SymbolView {...symbolProps("checkmark")} size={19} tintColor={colors.primary} />
            </Pressable>
          </View>
        ) : (
          <Pressable accessibilityRole="button" accessibilityLabel={`Edit ${name} budget, ${formatMoney(amount, currency)}`} onPress={() => { setDraft(String(amount)); setEditing(true); }} className="min-h-[44px] justify-center rounded-control px-2 active:bg-secondary">
            <PulseText face="mono" weight="medium" className="text-[12px] text-foreground">{formatMoney(amount, currency)}</PulseText>
          </Pressable>
        )}
      </View>
      <View className="h-[4px] overflow-hidden rounded-full bg-muted">
        <View className="h-full rounded-full" style={{ width: `${Math.min(100, Math.max(ratio > 0 ? 2 : 0, ratio * 100))}%`, backgroundColor: barColor }} />
      </View>
      <PulseText className="text-[10px]" style={{ color: ratio >= 1 ? colors.overBudget : ratio >= 0.8 ? colors.warning : colors.mutedForeground }}>
        {ratio >= 1 ? "Over limit" : ratio >= 0.8 ? "Near limit" : `${Math.round(ratio * 100)}% of monthly limit`}
      </PulseText>
    </View>
  );
}