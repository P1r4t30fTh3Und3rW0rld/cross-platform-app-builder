import { router } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View } from "react-native";

import { PulseText } from "@/components/PulseText";
import { ScreenHeading } from "@/components/ScreenHeading";
import { Toggle } from "@/components/native";
import { TransactionRow } from "@/components/TransactionRow";
import { usePulse } from "@/components/PulseProvider";
import { usePulseContentPadding } from "@/components/usePulseContentPadding";
import type { AlertTransaction, Currency } from "@/lib/alertsApi";
import { sourceLabel } from "@/lib/format";
import { useThemeColors } from "@/lib/theme";

type FilterItem = "All" | string;

function CycleFilter({ label, value, options, onChange }: { label: string; value: FilterItem; options: string[]; onChange: (value: string) => void }) {
  const index = options.indexOf(value);
  const next = options[(index + 1) % options.length] ?? options[0] ?? "All";
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${label} filter, ${value}. Tap to change.`} onPress={() => onChange(next)} className="min-h-[44px] justify-center rounded-control bg-muted px-3 active:opacity-80">
      <PulseText className="text-[11px] text-foreground">{label}: {value}</PulseText>
    </Pressable>
  );
}

export default function ActivityScreen() {
  const pulse = usePulse();
  const colors = useThemeColors();
  const contentPadding = usePulseContentPadding();
  const [search, setSearch] = useState("");
  const [account, setAccount] = useState("All");
  const [rail, setRail] = useState("All");
  const [type, setType] = useState("All");
  const [source, setSource] = useState("All");
  const [hideTransfers, setHideTransfers] = useState(true);
  const [uncategorizedOnly, setUncategorizedOnly] = useState(false);

  const accounts = useMemo(() => ["All", ...Array.from(new Set(pulse.transactions.map((row) => row.bankOrApp)))], [pulse.transactions]);
  const filtered = useMemo(() => pulse.transactions.filter((row) => {
    if (row.currency !== pulse.currency) return false;
    if (account !== "All" && row.bankOrApp !== account) return false;
    if (rail !== "All" && row.cardOrRail !== rail) return false;
    if (type !== "All" && row.type !== type.toLowerCase()) return false;
    if (source !== "All" && ![row.sourceChannel, ...(row.mergedFromChannels ?? [])].some((channel) => (source === "SMS" ? channel === "sms" : channel === "notification"))) return false;
    if (hideTransfers && row.isSelfTransfer) return false;
    if (uncategorizedOnly && row.category !== "Uncategorized") return false;
    const query = search.trim().toLowerCase();
    return !query || `${row.merchant} ${row.rawMerchant} ${row.bankOrApp} ${row.referenceId ?? ""} ${row.category}`.toLowerCase().includes(query);
  }), [pulse.transactions, pulse.currency, account, rail, type, source, hideTransfers, uncategorizedOnly, search]);

  const header = (
    <View>
      <ScreenHeading title="Activity" detail="Your captured transaction ledger" />
      <TextInput
        accessibilityLabel="Search transactions"
        value={search}
        onChangeText={setSearch}
        placeholder="Search merchant, bank or reference"
        placeholderTextColor={colors.mutedForeground}
        className="mb-3 min-h-[48px] rounded-control border border-border bg-card px-4 text-[14px] text-foreground"
        style={{ fontFamily: "PlusJakartaSans_400Regular" }}
      />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingRight: 20 }} className="mb-3">
        <CycleFilter label="Currency" value={pulse.currency} options={["INR", "USD", "EUR", "GBP"]} onChange={(value) => pulse.setCurrency(value as Currency)} />
        <CycleFilter label="Account" value={account === "All" ? "All" : account} options={accounts} onChange={setAccount} />
        <CycleFilter label="Rail" value={rail} options={["All", "UPI", "Card", "Bank", "Wallet", "Cash"]} onChange={setRail} />
        <CycleFilter label="Type" value={type} options={["All", "Expense", "Income"]} onChange={setType} />
        <CycleFilter label="Source" value={source} options={["All", "SMS", "Push"]} onChange={setSource} />
      </ScrollView>
      <View className="mb-4 flex-row gap-5">
        <Toggle label="Hide self-transfers" value={hideTransfers} onChange={setHideTransfers} />
        <Toggle label="Uncategorized only" value={uncategorizedOnly} onChange={setUncategorizedOnly} />
      </View>
      <PulseText face="mono" className="mb-1 text-[11px] text-muted-foreground">{filtered.length} transactions</PulseText>
    </View>
  );

  return (
    <KeyboardAvoidingView className="flex-1 bg-background" behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <FlatList
        data={filtered}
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
            showDivider={index < filtered.length - 1}
          />
        )}
        ListHeaderComponent={header}
        ListEmptyComponent={<PulseText className="py-8 text-[14px] text-muted-foreground">No transactions match these filters.</PulseText>}
        contentContainerStyle={contentPadding}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      />
    </KeyboardAvoidingView>
  );
}