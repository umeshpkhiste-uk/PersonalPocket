import { Ionicons } from "@react-native-vector-icons/ionicons";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ScreenBackground } from "@/src/components/shared/ScreenBackground";
import { SearchBar } from "@/src/components/shared/SearchBar";
import { RecentItems } from "@/src/components/dashboard/RecentItems";
import { StatsGrid } from "@/src/components/dashboard/StatsGrid";
import { AppLogo } from "@/src/components/shared/ui";
import { fonts } from "@/src/typography";
import { glassStyle, makeStyles, useTheme } from "@/src/theme";
import { allRecords } from "@/src/utils/helpers";
import { categoryMeta, getSummary, listCategories, recordsOf } from "@/src/vault/schema";
import { useVault } from "@/src/vault/VaultContext";

export default function Home() {
  const styles = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { data } = useVault();
  const [query, setQuery] = useState("");

  const all = useMemo(() => allRecords(data), [data]);

  const favorites = all.filter((i) => i.record.favorite).length;
  const usedCategories = listCategories(data).filter((c) => recordsOf(data, c).length > 0).length;

  const q = query.trim().toLowerCase();
  const list = q
    ? all.filter(({ category, record }) => {
        const s = getSummary(category, record);
        return `${s.title} ${s.subtitle} ${categoryMeta(data, category).title}`.toLowerCase().includes(q);
      })
    : all.slice(0, 5);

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
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 12, paddingBottom: 48 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.hero}>
          <AppLogo size={64} />
          <Text style={styles.brand}>PersonalPocket</Text>
          <Text style={styles.tagline}>Your Personal Vault</Text>
        </View>

        <SearchBar value={query} onChangeText={setQuery} placeholder="Search your vault..." />

        {!q ? (
          <StatsGrid stats={stats} />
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
          <RecentItems items={list} />
        )}
      </ScrollView>

    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { paddingHorizontal: 18, gap: 16 },
  hero: { alignItems: "center", gap: 2, paddingBottom: 4 },
  brand: { color: colors.onSurface, fontFamily: fonts.bold, fontSize: 24, marginTop: 10, textAlign: "center" },
  tagline: { color: colors.muted, fontFamily: fonts.medium, fontSize: 13.5, textAlign: "center" },
  sectionRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 4 },
  sectionTitle: { color: colors.onSurface, fontFamily: fonts.bold, fontSize: 18 },
  viewAll: { flexDirection: "row", alignItems: "center", gap: 2 },
  viewAllText: { color: colors.brandPrimary, fontFamily: fonts.semibold, fontSize: 14 },
  empty: { ...glassStyle(colors), flexDirection: "row", alignItems: "center", gap: 10, borderRadius: 18, padding: 16 },
  emptyText: { flex: 1, color: colors.muted, fontFamily: fonts.regular, fontSize: 13 },
}));
