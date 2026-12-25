import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, ScrollView, View } from "react-native";
import { SymbolView } from "expo-symbols";

import { ActionButton } from "@/components/ActionButton";
import { PulseText } from "@/components/PulseText";
import { CATEGORIES, type AutoRule, usePulse } from "@/components/PulseProvider";
import { Toggle } from "@/components/native";
import { usePulseContentPadding } from "@/components/usePulseContentPadding";
import { formatDate, formatMoney, sourceLabel } from "@/lib/format";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

export default function TransactionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const pulse = usePulse();
  const colors = useThemeColors();
  const contentPadding = usePulseContentPadding();
  const transaction = pulse.transactions.find((row) => row.externalId === id);
  const [category, setCategory] = useState(transaction?.category ?? "Uncategorized");

  const advanceCategory = () => {
    const index = CATEGORIES.indexOf(category as (typeof CATEGORIES)[number]);
    setCategory(CATEGORIES[(index + 1) % CATEGORIES.length] ?? "Uncategorized");
  };

  if (!transaction) {
    return (
      <View className="flex-1 items-center justify-center bg-background px-6">
        <PulseText className="text-[15px] text-muted-foreground">This transaction is no longer available.</PulseText>
        <Pressable accessibilityRole="button" onPress={() => router.back()} className="mt-3 min-h-[44px] justify-center px-4 active:bg-secondary">
          <PulseText weight="semibold" className="text-primary">Go back</PulseText>
        </Pressable>
      </View>
    );
  }

  const save = () => {
    pulse.updateTransaction(transaction.externalId, { category });
    router.back();
  };

  const saveRule = () => {
    const rule: AutoRule = {
      id: `rule-${Date.now()}`,
      keyword: transaction.rawMerchant || transaction.merchant,
      category,
      rename: "",
      type: transaction.type,
    };
    pulse.addRule(rule);
    const updated = pulse.applyRuleToExisting(rule);
    Alert.alert("Rule saved", updated ? `Applied to ${updated} matching transactions on this device.` : "It will apply to new alerts.");
  };

  return (
    <ScrollView contentContainerStyle={contentPadding} contentInsetAdjustmentBehavior="automatic" showsVerticalScrollIndicator={false}>
      <View className="mb-4 flex-row items-center justify-between">
        <PulseText className="text-[13px] text-muted-foreground">{transaction.bankOrApp} · {transaction.cardOrRail}</PulseText>
        <PulseText face="mono" className="text-[10px] text-muted-foreground">{sourceLabel(transaction.mergedFromChannels ?? [transaction.sourceChannel])}</PulseText>
      </View>
      <PulseText weight="semibold" className="text-[14px] text-muted-foreground">{transaction.merchant}</PulseText>
      <View className="mt-1 flex-row items-baseline gap-2">
        <PulseText face="mono" weight="medium" className="text-[30px]" style={{ color: transaction.type === "income" ? colors.income : colors.foreground }}>
          {transaction.type === "income" ? "+" : "−"}{formatMoney(transaction.amount, transaction.currency)}
        </PulseText>
      </View>
      <PulseText face="mono" className="mt-2 text-[12px] text-muted-foreground">{formatDate(transaction.date, { month: "long", day: "numeric", year: "numeric" })}</PulseText>

      <View className="mb-5 mt-6 border-t-hairline border-border">
        <DetailRow label="Account" value={`${transaction.bankOrApp}${transaction.accountLast4 ? ` · ••${transaction.accountLast4}` : ""}`} />
        <View className="min-h-[64px] flex-row items-center justify-between gap-4 border-b-hairline border-border">
          <PulseText className="text-[13px] text-muted-foreground">Category</PulseText>
          <Pressable accessibilityRole="button" accessibilityLabel={`Category ${category}. Tap to change.`} onPress={advanceCategory} className="min-h-[44px] min-w-[44px] flex-row items-center justify-end gap-2 rounded-control px-2 active:bg-secondary">
            <PulseText weight="medium" className="text-[14px] text-foreground">{category}</PulseText>
            <SymbolView {...symbolProps("chevron.down")} size={14} tintColor={colors.mutedForeground} />
          </Pressable>
        </View>
        {transaction.referenceId ? <DetailRow label="UTR / reference" value={transaction.referenceId} mono /> : null}
        {transaction.balanceAfter !== undefined ? <DetailRow label="Balance after" value={formatMoney(transaction.balanceAfter, transaction.currency)} mono /> : null}
        <DetailRow label="Alert source" value={sourceLabel(transaction.mergedFromChannels ?? [transaction.sourceChannel])} />
        {transaction.note ? <DetailRow label="Note" value={transaction.note} /> : null}
      </View>

      <View className="gap-2 border-b-hairline border-border pb-4">
        <Toggle
          label="Self-transfer"
          detail="Excluded from spending and savings totals"
          value={Boolean(transaction.isSelfTransfer)}
          onChange={(value) => pulse.updateTransaction(transaction.externalId, { isSelfTransfer: value })}
        />
        <Toggle
          label="Refund"
          detail="Mark this as a merchant refund"
          value={Boolean(transaction.isRefund)}
          onChange={(value) => pulse.updateTransaction(transaction.externalId, { isRefund: value })}
        />
      </View>
      <View className="mt-5 gap-3">
        <ActionButton label="Save category" onPress={save} />
        <ActionButton label="Save as auto-rule" variant="secondary" onPress={saveRule} />
      </View>
    </ScrollView>
  );
}

function DetailRow({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <View className="min-h-[60px] flex-row items-center justify-between gap-4 border-b-hairline border-border">
      <PulseText className="text-[13px] text-muted-foreground">{label}</PulseText>
      <PulseText face={mono ? "mono" : "ui"} className="flex-1 text-right text-[13px] text-foreground">{value}</PulseText>
    </View>
  );
}