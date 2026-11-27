// Design tokens for PersonalPocket — calm, premium, trust-critical vault.
// Light theme. Keys match the "color" block of /app/design_guidelines.json.
// Components build StyleSheets with makeStyles() and read colors with useTheme().

import { useMemo } from "react";
import { Appearance, Platform, StyleSheet, useColorScheme, ViewStyle } from "react-native";

export type ColorScheme = "light" | "dark";

const light = {
  // Surfaces. Screens are transparent so the app-wide gradient (AppBackground) shows through;
  // cards use translucent "glass" white. surfaceSolid is for anything that must be opaque
  // (privacy cover, bottom sheets, error screen).
  surface: "transparent",
  surfaceSolid: "#EEF3FF",
  onSurface: "#0F172A",
  surfaceSecondary: "rgba(255,255,255,0.62)",
  onSurfaceSecondary: "#0F172A",
  surfaceTertiary: "rgba(255,255,255,0.5)",
  onSurfaceTertiary: "#475569",
  surfaceInverse: "#0B1B4D",
  onSurfaceInverse: "#FFFFFF",
  sheet: "#FFFFFF",
  muted: "#64748B",

  // Brand — vivid royal blue
  brand: "#2563EB",
  onBrand: "#FFFFFF",
  brandPrimary: "#2563EB",
  onBrandPrimary: "#FFFFFF",
  brandSecondary: "#3B82F6",
  onBrandSecondary: "#FFFFFF",
  brandTertiary: "rgba(37,99,235,0.10)",
  onBrandTertiary: "#1D4ED8",

  // Status
  success: "#16A34A",
  onSuccess: "#FFFFFF",
  warning: "#EA580C",
  onWarning: "#FFFFFF",
  error: "#DC2626",
  onError: "#FFFFFF",
  info: "#2563EB",
  onInfo: "#FFFFFF",

  // Lines
  border: "rgba(255,255,255,0.85)",
  borderStrong: "#CBD5E1",
  divider: "rgba(15,23,42,0.06)",
};

export type ThemeColors = typeof light;

export const defaultScheme = "light" satisfies ColorScheme;

export const themes: { light: ThemeColors; dark?: ThemeColors } = { light };

export function setColorScheme(scheme: ColorScheme | null) {
  Appearance.setColorScheme?.(scheme ?? "unspecified");
}

setColorScheme?.(themes.dark ? null : defaultScheme);

export function useTheme(): { scheme: ColorScheme; colors: ThemeColors } {
  const system = useColorScheme();
  const scheme: ColorScheme = system && themes[system] ? system : defaultScheme;
  return { scheme, colors: themes[scheme] ?? themes.light };
}

export function makeStyles<T extends StyleSheet.NamedStyles<T> | StyleSheet.NamedStyles<any>>(
  factory: (colors: ThemeColors) => T & StyleSheet.NamedStyles<any>,
): () => T {
  return function useStyles(): T {
    const { colors } = useTheme();
    return useMemo(() => StyleSheet.create(factory(colors)), [colors]);
  };
}

// Frosted-glass card: translucent white, bright hairline border, soft blue shadow,
// and a real backdrop blur on web (native shows the translucent layer over the gradient).
export const glass: ViewStyle = {
  backgroundColor: light.surfaceSecondary,
  borderWidth: 1,
  borderColor: light.border,
  ...(Platform.OS === "web"
    ? ({ backdropFilter: "blur(18px) saturate(160%)", boxShadow: "0 8px 24px rgba(37,99,235,0.08)" } as any)
    : { shadowColor: "#1E3A8A", shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.08, shadowRadius: 16, elevation: 2 }),
};

// Primary blue gradient used by hero banners, primary buttons and the FAB.
export const brandGradient = ["#3B82F6", "#2563EB", "#1D4ED8"] as const;
