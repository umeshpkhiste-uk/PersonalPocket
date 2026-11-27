import { Ionicons } from "@react-native-vector-icons/ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { FrameModal } from "@/src/components/FrameModal";
import { ScreenBackground } from "@/src/components/ScreenBackground";
import { SearchBar } from "@/src/components/SearchBar";
import { GlassRow, IconTile } from "@/src/components/ui";
import { fonts } from "@/src/typography";
import { brandGradient, glass, makeStyles, useTheme } from "@/src/theme";
import { formatRelativeTime } from "@/src/utils/format";
import { usesNativeTabs } from "@/src/navigation";
import { ALL_CATEGORIES, CATEGORY_META, Category, getSummary, SUBTYPES, VaultRecord } from "@/src/vault/schema";
import { useVault } from "@/src/vault/VaultContext";

interface Item {
  category: Category;
  record: VaultRecord;
}

export default function Home() {
  const styles = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { data, lock } = useVault();
  const [addPickerOpen, setAddPickerOpen] = useState(false);
  const [query, setQuery] = useState("");

  const bottomChrome = usesNativeTabs ? insets.bottom : 0;

  const all = useMemo<Item[]>(() => {
    if (!data) return [];
    const out: Item[] = [];
    for (const category of ALL_CATEGORIES) for (const record of data[category]) out.push({ category, record });
    return out.sort((a, b) => b.record.updatedAt.localeCompare(a.record.updatedAt));
  }, [data]);

  const favorites = all.filter((i) => i.record.favorite).length;
  const usedCategories = ALL_CATEGORIES.filter((c) => (data?.[c]?.length ?? 0) > 0).length;

  const q = query.trim().toLowerCase();
  const list = q
    ? all.filter(({ category, record }) => {
        const s = getSummary(category, record);
        return `${s.title} ${s.subtitle} ${CATEGORY_META[category].title}`.toLowerCase().includes(q);
      })
    : all.slice(0, 5);

  const addToCategory = (category: Category) => {
    setAddPickerOpen(false);
    router.push({ pathname: "/form", params: { category, subtype: SUBTYPES[category][0]?.value ?? "" } });
  };

  const stats = [
    { icon: "key", tint: "#2563EB", value: String(all.length), label: "Total Items", onPress: () => router.navigate("/(tabs)/categories") },
    { icon: "star", tint: "#F59E0B", value: String(favorites), label: "Favorites", onPress: () => router.navigate("/(tabs)/favorites") },
    { icon: "shield-checkmark", tint: "#16A34A", value: "100%", label: "Encrypted", onPress: () => router.navigate("/(tabs)/more") },
    { icon: "folder", tint: "#7C3AED", value: String(usedCategories), label: "Categories", onPress: () => router.navigate("/(tabs)/categories") },
  ];

  return (
    <View style={styles.screen}>
      <ScreenBackground />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 12, paddingBottom: bottomChrome + 120 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.topActions}>
          <Pressable onPress={lock} style={styles.roundBtn} hitSlop={8} testID="home-lock-button" accessibilityLabel="Lock vault">
            <Ionicons name="lock-closed-outline" size={19} color={colors.onSurface} />
          </Pressable>
          <Pressable
            onPress={() => router.navigate("/(tabs)/more")}
            style={styles.roundBtn}
            hitSlop={8}
            testID="home-settings-button"
            accessibilityLabel="Settings"
          >
            <Ionicons name="settings-outline" size={20} color={colors.onSurface} />
          </Pressable>
        </View>

        <View style={styles.hero}>
          <LinearGradient colors={brandGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.logo}>
            <Ionicons name="shield-checkmark" size={38} color="#FFFFFF" />
          </LinearGradient>
          <View style={{ flex: 1 }}>
            <Text style={styles.brand}>PersonalPocket</Text>
            <Text style={styles.tagline}>Your Personal Vault</Text>
            <Text style={styles.taglineSmall}>Safe • Secure • Always Yours</Text>
          </View>
        </View>

        <SearchBar value={query} onChangeText={setQuery} placeholder="Search your vault..." />

        {!q ? (
          <View style={styles.statsGrid}>
            {stats.map((s) => (
              <Pressable key={s.label} onPress={s.onPress} style={({ pressed }) => [styles.stat, pressed && { opacity: 0.8 }]}>
                <Ionicons name={s.icon as any} size={26} color={s.tint} />
                <Text style={styles.statValue}>{s.value}</Text>
                <Text style={styles.statLabel}>{s.label}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}

        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>{q ? `Results (${list.length})` : "Recent Items"}</Text>
          {!q ? (
            <Pressable onPress={() => router.navigate("/(tabs)/categories")} hitSlop={8} style={styles.viewAll}>
              <Text style={styles.viewAllText}>View All</Text>
              <Ionicons name="chevron-forward" size={14} color={colors.brandPrimary} />
            </Pressable>
          ) : null}
        </View>

        {list.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name={q ? "search-outline" : "time-outline"} size={22} color={colors.muted} />
            <Text style={styles.emptyText}>{q ? "Nothing matches your search." : "Items you add or edit will show up here."}</Text>
          </View>
        ) : (
          <View style={{ gap: 10 }}>
            {list.map(({ category, record }) => {
              const meta = CATEGORY_META[category];
              const s = getSummary(category, record);
              return (
                <GlassRow
                  key={record.id}
                  icon={meta.icon}
                  tint={meta.tint}
                  title={s.title}
                  subtitle={`${s.subtitle || meta.title} · ${formatRelativeTime(record.updatedAt)}`}
                  right={record.favorite ? <Ionicons name="star" size={18} color="#F59E0B" /> : undefined}
                  onPress={() => router.push({ pathname: "/detail", params: { category, id: record.id } })}
                  testID={`recent-item-${record.id}`}
                />
              );
            })}
          </View>
        )}
      </ScrollView>

      <Pressable
        onPress={() => setAddPickerOpen(true)}
        style={[styles.fab, { bottom: usesNativeTabs ? insets.bottom + 16 : Platform.OS === "web" ? 16 + 64 : 16 }]}
        testID="home-add-fab"
        accessibilityLabel="Add item"
      >
        <LinearGradient colors={brandGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.fabInner}>
          <Ionicons name="add" size={30} color="#FFFFFF" />
        </LinearGradient>
      </Pressable>

      <FrameModal visible={addPickerOpen} transparent animationType="fade" onRequestClose={() => setAddPickerOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setAddPickerOpen(false)} />
        <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
          <View style={styles.handle} />
          <Text style={styles.sheetTitle}>Add to which category?</Text>
          {ALL_CATEGORIES.map((cat) => (
            <Pressable key={cat} style={styles.sheetOption} onPress={() => addToCategory(cat)} testID={`add-picker-${cat}`}>
              <IconTile icon={CATEGORY_META[cat].icon} tint={CATEGORY_META[cat].tint} size={38} />
              <Text style={styles.sheetOptionText}>{CATEGORY_META[cat].title}</Text>
            </Pressable>
          ))}
        </View>
      </FrameModal>
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { paddingHorizontal: 18, gap: 16 },
  topActions: { flexDirection: "row", justifyContent: "flex-end", gap: 10 },
  roundBtn: { ...glass, width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  hero: { flexDirection: "row", alignItems: "center", gap: 16, marginTop: -4 },
  logo: {
    width: 72,
    height: 72,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 10px 24px rgba(37,99,235,0.35)",
  } as any,
  brand: { color: colors.onSurface, fontFamily: fonts.bold, fontSize: 26 },
  tagline: { color: colors.onSurfaceTertiary, fontFamily: fonts.medium, fontSize: 14, marginTop: 2 },
  taglineSmall: { color: colors.muted, fontFamily: fonts.regular, fontSize: 12.5, marginTop: 1 },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  stat: { ...glass, flexBasis: "46%", flexGrow: 1, borderRadius: 20, paddingVertical: 16, alignItems: "center", gap: 4 },
  statValue: { color: colors.onSurface, fontFamily: fonts.bold, fontSize: 22, marginTop: 2 },
  statLabel: { color: colors.muted, fontFamily: fonts.medium, fontSize: 12.5 },
  sectionRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 4 },
  sectionTitle: { color: colors.onSurface, fontFamily: fonts.bold, fontSize: 18 },
  viewAll: { flexDirection: "row", alignItems: "center", gap: 2 },
  viewAllText: { color: colors.brandPrimary, fontFamily: fonts.semibold, fontSize: 14 },
  empty: { ...glass, flexDirection: "row", alignItems: "center", gap: 10, borderRadius: 18, padding: 16 },
  emptyText: { flex: 1, color: colors.muted, fontFamily: fonts.regular, fontSize: 13 },
  fab: { position: "absolute", right: 20, borderRadius: 30, boxShadow: "0 10px 24px rgba(37,99,235,0.4)" } as any,
  fabInner: { width: 60, height: 60, borderRadius: 30, alignItems: "center", justifyContent: "center" },
  backdrop: { flex: 1, backgroundColor: "rgba(15,23,42,0.45)" },
  sheet: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.sheet,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    padding: 20,
    gap: 2,
  },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: colors.borderStrong, alignSelf: "center", marginBottom: 12 },
  sheetTitle: { color: colors.onSurface, fontFamily: fonts.bold, fontSize: 18, marginBottom: 8 },
  sheetOption: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 8 },
  sheetOptionText: { color: colors.onSurface, fontFamily: fonts.medium, fontSize: 15 },
}));
