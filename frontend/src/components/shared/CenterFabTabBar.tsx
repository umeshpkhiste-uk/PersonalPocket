import { Ionicons } from "@react-native-vector-icons/ionicons";
import type { BottomTabBarProps } from "expo-router/build/layouts/Tabs";
import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import { Platform, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AddItemSheet } from "@/src/components/records/AddItemSheet";
import { brandGradient, makeStyles, useTheme } from "@/src/theme";
import { fonts } from "@/src/typography";

const ICONS: Record<string, string> = { index: "home", categories: "grid", favorites: "heart", more: "settings" };
const FAB = 56;

/** Bottom bar with a raised center "+" (Home · Categories · + · Favorites · Settings). */
export function CenterFabTabBar({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [addOpen, setAddOpen] = useState(false);

  const tab = (index: number) => {
    const route = state.routes[index];
    if (!route) return null;
    const focused = state.index === index;
    const label = descriptors[route.key].options.title ?? route.name;
    const color = focused ? colors.brandPrimary : colors.muted;
    const onPress = () => {
      const event = emitter.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
      if (!focused && !event.defaultPrevented) navigateToTab(route.key);
    };
    return (
      <Pressable
        key={route.key}
        onPress={onPress}
        style={styles.tab}
        accessibilityRole="tab"
        accessibilityState={{ selected: focused }}
        accessibilityLabel={label}
        testID={`tab-${route.name}`}
      >
        <Ionicons name={(focused ? ICONS[route.name] : `${ICONS[route.name]}-outline`) as any} size={23} color={color} />
        <Text style={[styles.label, { color }, focused && styles.labelActive]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85}>
          {label}
        </Text>
      </Pressable>
    );
  };

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      {tab(0)}
      {tab(1)}
      <View style={styles.fabSlot}>
        <Pressable
          onPress={() => setAddOpen(true)}
          style={({ pressed }) => [styles.fabRing, pressed && { transform: [{ scale: 0.95 }] }]}
          accessibilityRole="button"
          accessibilityLabel="Add item"
          testID="tab-add"
        >
          <LinearGradient colors={brandGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.fab}>
            <Ionicons name="add" size={28} color="#FFFFFF" />
          </LinearGradient>
        </Pressable>
      </View>
      {tab(2)}
      {tab(3)}
      <AddItemSheet visible={addOpen} onClose={() => setAddOpen(false)} />
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  bar: {
    flexDirection: "row",
    alignItems: "flex-end",
    backgroundColor: colors.sheet,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 8,
    paddingHorizontal: 2,
    ...(Platform.OS === "web"
      ? ({ boxShadow: "0 -6px 24px rgba(15,23,42,0.08)" } as object)
      : { shadowColor: "#0F172A", shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.08, shadowRadius: 16, elevation: 12 }),
  },
  tab: { flex: 1, alignItems: "center", justifyContent: "center", gap: 3, minHeight: 50, paddingVertical: 4 },
  label: { fontFamily: fonts.medium, fontSize: 10.5, letterSpacing: -0.1 },
  labelActive: { fontFamily: fonts.semibold },
  fabSlot: { width: FAB + 8, alignItems: "center" },
  // White ring in the bar colour lifts the button out of the bar, as in the "Center FAB" design.
  fabRing: {
    position: "absolute",
    bottom: 10,
    width: FAB + 10,
    height: FAB + 10,
    borderRadius: (FAB + 10) / 2,
    backgroundColor: colors.sheet,
    alignItems: "center",
    justifyContent: "center",
  },
  fab: {
    width: FAB,
    height: FAB,
    borderRadius: FAB / 2,
    alignItems: "center",
    justifyContent: "center",
    ...(Platform.OS === "web"
      ? ({ boxShadow: "0 10px 22px rgba(37,99,235,0.4)" } as object)
      : { shadowColor: "#2563EB", shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.35, shadowRadius: 12, elevation: 8 }),
  },
}));
