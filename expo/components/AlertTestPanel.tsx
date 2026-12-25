import { useState } from "react";
import { ActivityIndicator, Pressable, TextInput, View } from "react-native";
import { SymbolView } from "expo-symbols";

import { ActionButton } from "@/components/ActionButton";
import { PulseText } from "@/components/PulseText";
import { TransactionRow } from "@/components/TransactionRow";
import { usePulse } from "@/components/PulseProvider";
import type { AlertInput, IngestResponse, SourceChannel } from "@/lib/alertsApi";
import { formatMoney } from "@/lib/format";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

const sampleMessages = [
  { title: "UPI purchase", body: "INR 450 debited via UPI to Swiggy. HDFC Bank account XX4821. UTR 8412097763." },
  { title: "OTP noise", body: "Your OTP is 482193. Do not share this verification code." },
];

export function AlertTestPanel() {
  const { demoMode, ingest } = usePulse();
  const colors = useThemeColors();
  const [body, setBody] = useState("");
  const [channel, setChannel] = useState<SourceChannel>("sms");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<IngestResponse>();

  const parse = async () => {
    if (!body.trim() || loading) return;
    setLoading(true);
    setError("");
    setResult(undefined);
    const alert: AlertInput = {
      id: `paste-${Date.now()}`,
      sourceChannel: channel,
      sender: channel === "sms" ? "Bank message" : "Bank notification",
      title: "Test alert",
      body: body.trim(),
      timestamp: Date.now(),
    };
    try {
      setResult(await ingest([alert]));
    } catch (requestError) {
      const message = requestError instanceof Error ? requestError.message : "Could not reach the alert service.";
      setError(message === "Failed to fetch" || message.includes("Network request failed") ? "Could not connect. Check the API address and try again." : message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="gap-4">
      <View className="flex-row items-center justify-between">
        <PulseText weight="semibold" className="text-[17px] text-foreground">Alert simulator</PulseText>
        <PulseText face="mono" className="text-[11px] text-primary">{demoMode ? "DEMO" : "LIVE"}</PulseText>
      </View>
      <View className="flex-row gap-2">
        {(["sms", "notification"] as const).map((value) => {
          const selected = channel === value;
          return (
            <Pressable key={value} onPress={() => setChannel(value)} accessibilityRole="radio" accessibilityState={{ selected }} className={`min-h-[44px] flex-1 items-center justify-center rounded-control px-3 active:bg-secondary ${selected ? "bg-primary" : "bg-muted"}`}>
              <PulseText weight={selected ? "semibold" : "medium"} className={selected ? "text-[13px] text-primary-foreground" : "text-[13px] text-foreground"}>{value === "sms" ? "SMS" : "Notification"}</PulseText>
            </Pressable>
          );
        })}
      </View>
      <TextInput
        accessibilityLabel="Paste a bank SMS or notification"
        value={body}
        onChangeText={setBody}
        multiline
        textAlignVertical="top"
        placeholder="Paste a bank message or payment notification"
        placeholderTextColor={colors.mutedForeground}
        className="min-h-[132px] rounded-control border border-border bg-card px-4 py-3 text-[14px] text-foreground"
        style={{ fontFamily: "PlusJakartaSans_400Regular" }}
      />
      <View className="flex-row flex-wrap gap-2">
        {sampleMessages.map((sample) => (
          <Pressable key={sample.title} onPress={() => setBody(sample.body)} className="min-h-[44px] justify-center rounded-control bg-muted px-3 active:opacity-80">
            <PulseText className="text-[12px] text-foreground">{sample.title}</PulseText>
          </Pressable>
        ))}
      </View>
      <ActionButton label={loading ? "Testing alert…" : error ? "Try again" : "Parse & test"} onPress={() => void parse()} disabled={loading || !body.trim()}>
        {loading ? <ActivityIndicator size="small" color={colors.primaryForeground} /> : null}
      </ActionButton>
      {loading ? <PulseText className="text-[12px] text-muted-foreground">Sending this alert to the selected parser.</PulseText> : null}
      {error ? (
        <View className="flex-row items-start gap-2 rounded-control bg-muted p-3">
          <SymbolView {...symbolProps("exclamationmark.triangle")} size={17} tintColor={colors.warning} />
          <PulseText className="flex-1 text-[13px] text-foreground">{error}</PulseText>
        </View>
      ) : null}
      {result ? <IngestResult result={result} /> : null}
    </View>
  );
}

function IngestResult({ result }: { result: IngestResponse }) {
  const { currency } = usePulse();
  const colors = useThemeColors();
  const summary = [
    { label: "Accepted", value: result.acceptedCount, color: colors.income },
    { label: "Merged", value: result.mergedDuplicates, color: colors.primary },
    { label: "Skipped", value: result.skippedCount, color: colors.warning },
  ];
  return (
    <View className="gap-3 border-t-hairline border-border pt-4">
      <View className="flex-row">
        {summary.map((item, index) => (
          <View key={item.label} className={`flex-1 ${index > 0 ? "border-l-hairline border-border pl-3" : ""}`}>
            <PulseText face="mono" weight="medium" className="text-[19px]" style={{ color: item.color }}>{item.value}</PulseText>
            <PulseText className="text-[11px] text-muted-foreground">{item.label}</PulseText>
          </View>
        ))}
      </View>
      {Object.keys(result.skipReasons).length ? (
        <View className="flex-row flex-wrap gap-x-4 gap-y-1">
          {Object.entries(result.skipReasons).map(([reason, count]) => (
            <PulseText key={reason} className="text-[12px] text-muted-foreground">{reason.replaceAll("_", " ")}  {count}</PulseText>
          ))}
        </View>
      ) : null}
      {result.transactions.length ? (
        <View>
          {result.transactions.map((transaction, index) => (
            <TransactionRow
              key={transaction.externalId}
              transaction={transaction}
              onPress={() => undefined}
              showDivider={index < result.transactions.length - 1}
            />
          ))}
        </View>
      ) : result.skippedCount ? (
        <PulseText className="text-[13px] text-muted-foreground">This alert was filtered as noise.</PulseText>
      ) : (
        <PulseText className="text-[13px] text-muted-foreground">No transaction was returned for {formatMoney(0, currency)}.</PulseText>
      )}
    </View>
  );
}