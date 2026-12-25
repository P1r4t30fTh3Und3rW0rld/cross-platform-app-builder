import { Pressable, View, type PressableProps } from "react-native";
import type { ReactNode } from "react";

import { PulseText } from "@/components/PulseText";

interface ActionButtonProps extends PressableProps {
  label: string;
  variant?: "primary" | "secondary" | "quiet";
  compact?: boolean;
  children?: ReactNode;
}

export function ActionButton({ label, variant = "primary", compact = false, className, children, ...props }: ActionButtonProps) {
  const base = compact ? "min-h-[44px] px-3" : "min-h-[52px] px-4";
  const visual = variant === "primary"
    ? "bg-primary active:opacity-80"
    : variant === "secondary"
      ? "bg-muted active:opacity-80"
      : "active:bg-secondary";
  const text = variant === "primary" ? "text-primary-foreground" : "text-foreground";
  return (
    <Pressable accessibilityRole="button" className={`items-center justify-center rounded-control ${base} ${visual} ${className ?? ""}`} {...props}>
      <View className="min-h-[28px] flex-row items-center justify-center gap-2">
        {children}
        <PulseText weight="semibold" className={`text-[14px] ${text}`}>{label}</PulseText>
      </View>
    </Pressable>
  );
}