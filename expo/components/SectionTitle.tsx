import { View } from "react-native";

import { PulseText } from "@/components/PulseText";

export function SectionTitle({ title, trailing }: { title: string; trailing?: React.ReactNode }) {
  return (
    <View className="mb-3 mt-8 min-h-[32px] flex-row items-center justify-between">
      <PulseText weight="semibold" className="text-[17px] text-foreground">{title}</PulseText>
      {trailing}
    </View>
  );
}