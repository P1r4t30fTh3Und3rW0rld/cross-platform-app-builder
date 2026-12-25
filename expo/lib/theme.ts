import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#F6F7F9",
    foreground: "#0F172A",
    card: "#ffffff",
    cardForeground: "#0F172A",
    primary: "#0F766E",
    primaryForeground: "#ffffff",
    secondary: "#EDF1F4",
    secondaryForeground: "#0F172A",
    muted: "#EDF1F4",
    mutedForeground: "#526072",
    destructive: "#DC2626",
    destructiveForeground: "#ffffff",
    border: "#DEE4EA",
    input: "#EDF1F4",
    income: "#059669",
    warning: "#B45309",
    overBudget: "#DC2626",
  },
  dark: {
    background: "#101820",
    foreground: "#F3F6F8",
    card: "#18232C",
    cardForeground: "#F3F6F8",
    primary: "#5EEAD4",
    primaryForeground: "#0F172A",
    secondary: "#25323B",
    secondaryForeground: "#ECF3F5",
    muted: "#25323B",
    mutedForeground: "#AFBBC2",
    destructive: "#F87171",
    destructiveForeground: "#1C1917",
    border: "#334149",
    input: "#25323B",
    income: "#6EE7B7",
    warning: "#FBBF24",
    overBudget: "#FCA5A5",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
