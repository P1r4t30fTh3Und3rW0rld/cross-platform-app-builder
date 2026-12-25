import { router } from "expo-router";
import { FlatList, Pressable, View } from "react-native";
import { SymbolView } from "expo-symbols";

import { CurrencyPicker } from "@/components/CurrencyPicker";
import { PulseText } from "@/components/PulseText";
import { ScreenHeading } from "@/components/ScreenHeading";
import { SectionTitle } from "@/components/SectionTitle";
import { TransactionRow } from "@/components/TransactionRow";
import { usePulse } from "@/components/PulseProvider";
import { usePulseContentPadding } from "@/components/usePulseContentPadding";
import { type AlertTransaction } from "@/lib/alertsApi";
import { formatMoney, todayLabel } from "@/lib/format";
import { netSaved, safeToSpendDaily, sixMonthTrend, sumIncome, sumSpending } from "@/lib/finance";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

const today = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

export default function OverviewScreen() {
  const pulse = usePulse();
  const colors = useThemeColors();
  const contentPadding = usePulseContentPadding();
  const { currency, transactions } = pulse;
  const monthKey = today().slice(0, 7);
  const monthRows = transactions.filter((row) => row.currency === currency && row.date.startsWith(monthKey));
  const monthIncome = sumIncome(monthRows, currency);
  const monthSpend = sumSpending(monthRows, currency);
  const monthBudget = Object.values(pulse.budgets[currency] ?? {}).reduce((total, amount) => total + amount, 0);
  const currentDate = new Date();
  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const daysRemaining = Math.max(1, daysInMonth - currentDate.getDate() + 1);
  const safeDaily = safeToSpendDaily(monthBudget, monthSpend, daysRemaining);
  const recent = transactions.filter((row) => row.currency === currency).slice(0, 8);
  const todayRows = transactions.filter((row) => row.date === today() && row.currency === currency);
  const todayIncome = sumIncome(todayRows, currency);
  const todaySpend = sumSpending(todayRows, currency);

  const header = (
    <View>
      <View className="mb-2 flex-row items-center justify-between">
        <PulseText weight="bold" className="text-[14px] tracking-[1.4px] text-primary">PULSE</PulseText>
        <PulseText face="mono" className="text-[10px] text-muted-foreground">{pulse.demoMode ? "DEMO DATA" : "CONNECTED"}</PulseText>
      </View>
      <ScreenHeading title="Today" detail={todayLabel()} trailing={<CurrencyPicker value={currency} onChange={pulse.setCurrency} />} />

      <View className="border-t-hairline border-border">
        <View className="flex-row border-b-hairline border-border">
          <MetricCell label="Income" value={formatMoney(monthIncome, currency)} detail="This month" valueColor={colors.income} />
          <MetricCell label="Spending" value={formatMoney(monthSpend, currency)} detail="Transfers excluded" divided valueColor={colors.foreground} />
        </View>
        <View className="flex-row border-b-hairline border-border">
          <MetricCell label="Net saved" value={formatMoney(netSaved(monthRows, currency), currency)} detail="This month" valueColor={netSaved(monthRows, currency) >= 0 ? colors.income : colors.overBudget} />
          <MetricCell label="Safe each day" value={formatMoney(safeDaily, currency)} detail={`${daysRemaining} days left`} divided valueColor={colors.primary} />
        </View>
      </View>

      <View className="mt-5 border-t-hairline border-border pt-4">
        <View className="mb-3 flex-row items-center justify-between">
          <View className="flex-row items-center gap-2">
            <SymbolView {...symbolProps("waveform.path.ecg")} size={18} tintColor={colors.primary} />
            <PulseText weight="semibold" className="text-[15px] text-foreground">Live capture</PulseText>
          </View>
          <PulseText face="mono" className="text-[10px] text-muted-foreground">TODAY</PulseText>
        </View>
        <View className="mb-3 flex-row">
          <CaptureStat label="Captured" value={pulse.captureStats.captured} />
          <CaptureStat label="Merged" value={pulse.captureStats.merged} divided />
          <CaptureStat label="Ignored" value={pulse.captureStats.ignored} divided />
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/test-alert")}
          className="min-h-[48px] flex-row items-center justify-center gap-2 rounded-control bg-primary px-4 active:opacity-80"
        >
          <SymbolView {...symbolProps("text.append")} size={17} tintColor={colors.primaryForeground} />
          <PulseText weight="semibold" className="text-[13px] text-primary-foreground">Test alert paste</PulseText>
        </Pressable>
      </View>

      <SectionTitle title="Cash flow · 6 months" />
      <CashFlowChart currency={currency} />

      <SectionTitle title="Spending vs budget" />
      <BudgetPreview rows={monthRows} currency={currency} budgets={pulse.budgets[currency] ?? {}} />

      <SectionTitle
        title="Recent activity"
        trailing={pulse.hasExampleData ? (
          <Pressable accessibilityRole="button" onPress={pulse.clearExampleData} className="min-h-[44px] justify-center px-2 active:bg-secondary">
            <PulseText className="text-[12px] text-muted-foreground">Example data · Clear</PulseText>
          </Pressable>
        ) : null}
      />
      {pulse.hasExampleData ? <PulseText className="mb-2 text-[11px] text-muted-foreground">Sample activity</PulseText> : null}
      {todayIncome + todaySpend >= 0 ? null : null}
    </View>
  );

  return (
    <FlatList
      data={recent}
      keyExtractor={(item) => item.externalId}
      renderItem={({ item, index }) => (
        <TransactionRow
          transaction={item}
          onPress={() => router.push(`/transaction/${item.externalId}`)}
          onQuickCategory={() => {
            const categories = ["Groceries", "Dining", "Transport", "Shopping", "Bills", "Home"];
            const current = categories.indexOf(item.category);
            pulse.updateTransaction(item.externalId, { category: categories[(current + 1 + categories.length) % categories.length] });
          }}
          showDivider={index < recent.length - 1}
        />
      )}
      ListHeaderComponent={header}
      ListEmptyComponent={<PulseText className="py-8 text-[14px] text-muted-foreground">No transactions in {currency} yet.</PulseText>}
      contentContainerStyle={contentPadding}
      contentInsetAdjustmentBehavior="automatic"
      showsVerticalScrollIndicator={false}
    />
  );
}

function MetricCell({ label, value, detail, divided, valueColor }: { label: string; value: string; detail: string; divided?: boolean; valueColor: string }) {
  return (
    <View className={`min-h-[98px] flex-1 justify-center py-3 ${divided ? "border-l-hairline border-border pl-4" : "pr-4"}`}>
      <PulseText className="mb-1 text-[12px] text-muted-foreground">{label}</PulseText>
      <PulseText face="mono" weight="medium" className="text-[19px]" style={{ color: valueColor }}>{value}</PulseText>
      <PulseText className="mt-1 text-[10px] text-muted-foreground">{detail}</PulseText>
    </View>
  );
}

function CaptureStat({ label, value, divided }: { label: string; value: number; divided?: boolean }) {
  return (
    <View className={`flex-1 ${divided ? "border-l-hairline border-border pl-3" : ""}`}>
      <PulseText face="mono" weight="medium" className="text-[18px] text-foreground">{value}</PulseText>
      <PulseText className="text-[10px] text-muted-foreground">{label}</PulseText>
    </View>
  );
}

function CashFlowChart({ currency }: { currency: "INR" | "USD" | "EUR" | "GBP" }) {
  const colors = useThemeColors();
  const months = sixMonthTrend(currency);
  const maxAmount = Math.max(...months.flatMap((month) => [month.income, month.spending]), 1);
  return (
    <View accessibilityRole="image" accessibilityLabel={`Six month cash flow for ${currency}`} className="flex-row items-end justify-between border-b-hairline border-border pb-2">
      {months.map((month, index) => (
        <View key={`${month.label}-${index}`} className="flex-1 items-center gap-2">
          <View className="h-[74px] w-full flex-row items-end justify-center gap-1">
            <View className="w-[9px] rounded-t-control" style={{ height: Math.max(3, (month.income / maxAmount) * 70), backgroundColor: colors.income, opacity: 0.68 }} />
            <View className="w-[9px] rounded-t-control" style={{ height: Math.max(3, (month.spending / maxAmount) * 70), backgroundColor: colors.primary, opacity: 0.72 }} />
          </View>
          <PulseText face="mono" className="text-[10px] text-muted-foreground">{month.label}</PulseText>
        </View>
      ))}
    </View>
  );
}

function BudgetPreview({ rows, currency, budgets }: { rows: AlertTransaction[]; currency: "INR" | "USD" | "EUR" | "GBP"; budgets: Record<string, number> }) {
  const colors = useThemeColors();
  const spentByCategory = rows.reduce<Record<string, number>>((summary, row) => {
    if (row.type === "expense" && !row.isSelfTransfer) summary[row.category] = (summary[row.category] ?? 0) + row.amount;
    return summary;
  }, {});
  const categories = ["Groceries", "Dining", "Transport"];
  return (
    <View className="gap-4">
      {categories.map((category) => {
        const spent = spentByCategory[category] ?? 0;
        const limit = budgets[category] ?? 1;
        const ratio = spent / Math.max(1, limit);
        const color = ratio >= 1 ? colors.overBudget : ratio >= 0.8 ? colors.warning : colors.primary;
        return (
          <View key={category} className="gap-2">
            <View className="flex-row items-center justify-between gap-2">
              <PulseText className="text-[13px] text-foreground">{category}</PulseText>
              <PulseText face="mono" className="text-[11px] text-muted-foreground">{formatMoney(spent, currency)} / {formatMoney(limit, currency)}</PulseText>
            </View>
            <View className="h-[3px] overflow-hidden rounded-full bg-muted">
              <View className="h-full rounded-full" style={{ width: `${Math.min(100, Math.max(2, ratio * 100))}%`, backgroundColor: color }} />
            </View>
          </View>
        );
      })}
    </View>
  );
}