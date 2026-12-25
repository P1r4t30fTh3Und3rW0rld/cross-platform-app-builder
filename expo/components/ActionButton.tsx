import { Pressable, type PressableProps } from "react-native";

import { PulseText } from "@/components/PulseText";

interface ActionButtonProps extends PressableProps {
  label: string;
  variant?: "primary" | "secondary" | "quiet";
  compact?: boolean;
}

export function ActionButton({ label, variant = "primary", compact = false, className, ...props }: ActionButtonProps) {
  const base = compact ? "min-h-[44px] px-3" : "min-h-[52px] px-4";
  const visual = variant === "primary"
    ? "bg-primary active:opacity-80"
    : variant === "secondary"
      ? "bg-muted active:opacity-80"
      : "active:bg-secondary";
  const text = variant === "primary" ? "text-primary-foreground" : "text-foreground";
  return (
    <Pressable accessibilityRole="button" className={`items-center justify-center rounded-control ${base} ${visual} ${className ?? ""}`} {...props}>
      <PulseText weight="semibold" className={`text-[14px] ${text}`}>{label}</PulseText>
    </Pressable>
  );
}