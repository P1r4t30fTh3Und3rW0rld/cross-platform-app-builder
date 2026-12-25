import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";

export function usePulseContentPadding(horizontal = 20) {
  const insets = useSafeAreaInsets();
  const tabBarClearance = useTabBarClearance();
  return {
    paddingHorizontal: horizontal,
    paddingTop: Platform.OS === "ios" ? 8 : insets.top + 8,
    paddingBottom: tabBarClearance + 24,
  };
}