import { NativeTabs } from "expo-router/native-tabs";

import { accent, accentTint, pulseTabs } from "@/lib/tabs";

export default function TabLayout() {
  return (
    <NativeTabs tintColor={accent} indicatorColor={accentTint} labelVisibilityMode="labeled">
      {pulseTabs.map((tab) => (
        <NativeTabs.Trigger key={tab.name} name={tab.name}>
          <NativeTabs.Trigger.Icon sf={tab.sf} md={tab.md} />
          <NativeTabs.Trigger.Label>{tab.title}</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
      ))}
    </NativeTabs>
  );
}