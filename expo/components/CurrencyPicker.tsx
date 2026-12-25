import { Pressable, View } from "react-native";

import { type Currency } from "@/lib/alertsApi";
import { PulseText } from "@/components/PulseText";

const currencies: Currency[] = ["INR", "USD", "EUR", "GBP"];

export function CurrencyPicker({ value, onChange }: { value: Currency; onChange: (currency: Currency) => void }) {
  return (
    <View className="flex-row gap-1" accessibilityRole="tablist" accessibilityLabel="Display currency">
      {currencies.map((currency) => {
        const selected = currency === value;
        return (
          <Pressable
            key={currency}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(currency)}
            className={`min-h-[44px] min-w-[54px] items-center justify-center rounded-control px-2 active:bg-secondary ${selected ? "bg-primary" : ""}`}
          >
            <PulseText face="mono" weight={selected ? "medium" : "regular"} className={selected ? "text-[12px] text-primary-foreground" : "text-[12px] text-muted-foreground"}>
              {currency}
            </PulseText>
          </Pressable>
        );
      })}
    </View>
  );
}