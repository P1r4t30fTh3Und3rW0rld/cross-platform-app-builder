import { View } from "react-native";

import { PulseText } from "@/components/PulseText";

export function ScreenHeading({ title, detail, trailing }: { title: string; detail?: string; trailing?: React.ReactNode }) {
  return (
    <View className="mb-5 flex-row items-start justify-between gap-3">
      <View className="flex-1 gap-1">
        <PulseText weight="bold" className="text-[26px] text-foreground">{title}</PulseText>
        {detail ? <PulseText className="text-[13px] text-muted-foreground">{detail}</PulseText> : null}
      </View>
      {trailing}
    </View>
  );
}