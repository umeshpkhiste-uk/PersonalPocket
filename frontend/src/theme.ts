// Design tokens for PersonalPocket — calm, premium, trust-critical vault.
// Light + dark themes. Light keys match the "color" block of docs/design_guidelines.json.
// Components build StyleSheets with makeStyles() and read colors with useTheme().
// The user picks Light / Dark / System in Settings (setThemePreference); System follows the device.

import { useMemo, useSyncExternalStore } from "react";
import { Appearance, ImageStyle, Platform, StyleSheet, TextStyle, ViewStyle } from "react-native";

export type ColorScheme = "light" | "dark";
export type ThemePreference = "system" | ColorScheme;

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

  // Glass + surfaces that differ per theme
  glassBg: "rgba(255,255,255,0.62)",
  glassBorder: "rgba(255,255,255,0.85)",
  glassStrong: "rgba(255,255,255,0.85)",
  glassShadow: "0 8px 24px rgba(37,99,235,0.08)",
  softButton: "rgba(219,234,254,0.7)",
  outlineButton: "rgba(255,255,255,0.55)",
  dashedFill: "rgba(255,255,255,0.4)",
  tabBar: "rgba(255,255,255,0.78)",
  tabBarBorder: "rgba(255,255,255,0.9)",
  successSoft: "rgba(220,252,231,0.6)",
  onSuccessSoft: "#166534",
  successPill: "rgba(22,163,74,0.12)",
  onSuccessPill: "#15803D",
  dangerSoft: "#FBEAEA",
  dangerButton: "#DC2626",
  backdrop: "rgba(15,23,42,0.45)",
  pageBg: "#E6EEFF",
  bgGradient: ["#E8F0FF", "#F1EEFF", "#E9F3FF"] as readonly [string, string, string],
  blobs: ["#93C5FD", "#C4B5FD", "#A5F3FC"] as readonly [string, string, string],
};

export type ThemeColors = typeof light;

const dark: ThemeColors = {
  surface: "transparent",
  surfaceSolid: "#0B1220",
  onSurface: "#E6EDFB",
  surfaceSecondary: "rgba(30,41,59,0.55)",
  onSurfaceSecondary: "#E6EDFB",
  surfaceTertiary: "rgba(30,41,59,0.45)",
  onSurfaceTertiary: "#A8B6CE",
  surfaceInverse: "#0B1B4D",
  onSurfaceInverse: "#FFFFFF",
  sheet: "#131C2E",
  muted: "#8D9BB4",

  brand: "#3B82F6",
  onBrand: "#FFFFFF",
  brandPrimary: "#60A5FA",
  onBrandPrimary: "#FFFFFF",
  brandSecondary: "#3B82F6",
  onBrandSecondary: "#FFFFFF",
  brandTertiary: "rgba(96,165,250,0.16)",
  onBrandTertiary: "#93C5FD",

  success: "#4ADE80",
  onSuccess: "#052E16",
  warning: "#FB923C",
  onWarning: "#1C1917",
  error: "#F87171",
  onError: "#FFFFFF",
  info: "#60A5FA",
  onInfo: "#FFFFFF",

  border: "rgba(255,255,255,0.10)",
  borderStrong: "#334155",
  divider: "rgba(255,255,255,0.08)",

  glassBg: "rgba(30,41,59,0.55)",
  glassBorder: "rgba(148,163,184,0.18)",
  glassStrong: "rgba(30,41,59,0.9)",
  glassShadow: "0 8px 24px rgba(0,0,0,0.35)",
  softButton: "rgba(59,130,246,0.18)",
  outlineButton: "rgba(15,23,42,0.4)",
  dashedFill: "rgba(15,23,42,0.35)",
  tabBar: "rgba(15,23,42,0.82)",
  tabBarBorder: "rgba(148,163,184,0.16)",
  successSoft: "rgba(22,101,52,0.28)",
  onSuccessSoft: "#BBF7D0",
  successPill: "rgba(74,222,128,0.16)",
  onSuccessPill: "#86EFAC",
  dangerSoft: "rgba(248,113,113,0.16)",
  dangerButton: "#DC2626",
  backdrop: "rgba(0,0,0,0.6)",
  pageBg: "#060B16",
  bgGradient: ["#0B1220", "#121735", "#0A1A2F"],
  blobs: ["#1D4ED8", "#6D28D9", "#0E7490"],
};

export const defaultScheme = "light" satisfies ColorScheme;

export const themes: Record<ColorScheme, ThemeColors> = { light, dark };

// ---- theme preference (module-level so non-React code like `glass` can read it) ----
let preference: ThemePreference = "system";
const listeners = new Set<() => void>();

function systemScheme(): ColorScheme {
  return Appearance.getColorScheme() === "dark" ? "dark" : "light";
}

export function resolveScheme(pref: ThemePreference = preference): ColorScheme {
  return pref === "system" ? systemScheme() : pref;
}

export function getThemePreference(): ThemePreference {
  return preference;
}

export function setThemePreference(next: ThemePreference) {
  if (next === preference) return;
  preference = next;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const sub = Appearance.addChangeListener(() => listener());
  return () => {
    listeners.delete(listener);
    sub.remove();
  };
}

/** The user's choice (system/light/dark), for the Settings screen. */
export function useThemePreference(): ThemePreference {
  return useSyncExternalStore(subscribe, getThemePreference, getThemePreference);
}

export function useTheme(): { scheme: ColorScheme; colors: ThemeColors } {
  const scheme = useSyncExternalStore(subscribe, () => resolveScheme(), () => resolveScheme());
  return { scheme, colors: themes[scheme] };
}

type NamedStyles = Record<string, ViewStyle | TextStyle | ImageStyle>;

export function makeStyles<T extends NamedStyles>(factory: (colors: ThemeColors) => T): () => T {
  return function useStyles(): T {
    const { colors } = useTheme();
    return useMemo(() => StyleSheet.create(factory(colors)), [colors]);
  };
}

// Frosted-glass card: translucent surface, hairline border, soft shadow, and a real backdrop blur on web.
// Getters read the active theme at the moment the style is built, so `...glass` inside makeStyles
// (which rebuilds when the theme changes) always gets the right colours.
const active = () => themes[resolveScheme()];
export const glass: ViewStyle = {
  get backgroundColor() {
    return active().glassBg;
  },
  borderWidth: 1,
  get borderColor() {
    return active().glassBorder;
  },
};
if (Platform.OS === "web") {
  Object.assign(glass, { backdropFilter: "blur(18px) saturate(160%)" });
  Object.defineProperty(glass, "boxShadow", { enumerable: true, get: () => active().glassShadow });
} else {
  Object.assign(glass, { shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.08, shadowRadius: 16, elevation: 2 });
  Object.defineProperty(glass, "shadowColor", { enumerable: true, get: () => (resolveScheme() === "dark" ? "#000000" : "#1E3A8A") });
}

// Primary blue gradient used by hero banners, primary buttons and the FAB.
export const brandGradient = ["#3B82F6", "#2563EB", "#1D4ED8"] as const;
