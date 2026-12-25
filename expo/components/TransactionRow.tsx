import { SymbolView } from "expo-symbols";
import { Pressable, View } from "react-native";

import { PulseText } from "@/components/PulseText";
import type { AlertTransaction } from "@/lib/alertsApi";
import { formatDate, formatMoney, sourceLabel } from "@/lib/format";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

const railSymbols = {
  UPI: "arrow.up.arrow.down.circle",
  Card: "creditcard",
  Bank: "building.columns",
  Wallet: "creditcard",
  Cash: "banknote",
  Unknown: "circle",
} as const;

interface TransactionRowProps {
  transaction: AlertTransaction;
  onPress: () => void;
  onQuickCategory?: () => void;
  showDivider?: boolean;
}

export function TransactionRow({ transaction, onPress, onQuickCategory, showDivider = true }: TransactionRowProps) {
  const colors = useThemeColors();
  const amountColor = transaction.type === "income" ? colors.income : colors.foreground;
  const channels = transaction.mergedFromChannels ?? [transaction.sourceChannel];

  return (
    <View className={`min-h-[84px] flex-row items-center gap-2 py-3 ${showDivider ? "border-b-hairline border-border" : ""}`}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${transaction.merchant}, ${formatMoney(transaction.amount, transaction.currency)}, ${formatDate(transaction.date)}. Open details`}
        onPress={onPress}
        className="min-h-[60px] flex-1 flex-row items-center gap-3 rounded-control active:bg-secondary"
      >
        <View className="h-10 w-10 items-center justify-center rounded-control bg-muted">
          <SymbolView {...symbolProps(railSymbols[transaction.cardOrRail])} size={19} tintColor={colors.primary} />
        </View>
        <View className="min-w-0 flex-1 gap-1">
          <View className="flex-row items-center justify-between gap-2">
            <PulseText weight="semibold" className="flex-1 text-[14px] text-foreground">{transaction.merchant}</PulseText>
            <PulseText face="mono" weight="medium" className="text-[13px]" style={{ color: amountColor }}>
              {transaction.type === "income" ? "+" : "−"}{formatMoney(transaction.amount, transaction.currency)}
            </PulseText>
          </View>
          <View className="flex-row flex-wrap items-center gap-x-3 gap-y-1">
            <PulseText className="text-[11px] text-muted-foreground">{transaction.bankOrApp}</PulseText>
            <PulseText className="text-[11px] text-muted-foreground">{transaction.cardOrRail}</PulseText>
            {transaction.accountLast4 ? <PulseText face="mono" className="text-[10px] text-muted-foreground">••{transaction.accountLast4}</PulseText> : null}
            {channels.length > 1 ? <PulseText className="text-[11px] text-primary">{sourceLabel(channels)}</PulseText> : null}
          </View>
          <PulseText face="mono" className="text-[10px] text-muted-foreground">{formatDate(transaction.date)}</PulseText>
        </View>
      </Pressable>
      {onQuickCategory ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Change category for ${transaction.merchant}, currently ${transaction.category}`}
          onPress={onQuickCategory}
          className="min-h-[44px] min-w-[44px] items-end justify-center rounded-control px-1 active:bg-secondary"
        >
          <PulseText className="max-w-[72px] text-right text-[10px] text-muted-foreground">{transaction.category}</PulseText>
        </Pressable>
      ) : null}
    </View>
  );
}