import { Text as NativeText, type TextProps } from "react-native";

type Face = "ui" | "mono";
type Weight = "regular" | "medium" | "semibold" | "bold";

const families: Record<Face, Partial<Record<Weight, string>>> = {
  ui: {
    regular: "PlusJakartaSans_400Regular",
    medium: "PlusJakartaSans_500Medium",
    semibold: "PlusJakartaSans_600SemiBold",
    bold: "PlusJakartaSans_700Bold",
  },
  mono: {
    regular: "IBMPlexMono_400Regular",
    medium: "IBMPlexMono_500Medium",
    semibold: "IBMPlexMono_600SemiBold",
  },
};

interface PulseTextProps extends TextProps {
  face?: Face;
  weight?: Weight;
  className?: string;
}

export function PulseText({ face = "ui", weight = "regular", style, ...props }: PulseTextProps) {
  return (
    <NativeText
      {...props}
      style={[{ fontFamily: families[face][weight] ?? families[face].regular, ...(face === "mono" ? { fontVariant: ["tabular-nums"] } : {}) }, style]}
    />
  );
}