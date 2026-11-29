import { Ionicons } from "@react-native-vector-icons/ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ScreenBackground } from "@/src/components/shared/ScreenBackground";
import { SearchBar } from "@/src/components/shared/SearchBar";
import { IconTile } from "@/src/components/shared/ui";
import { fonts } from "@/src/typography";
import { brandGradient, glassStyle, makeStyles, useTheme } from "@/src/theme";
import { AddCategorySheet } from "@/src/components/records/AddCategorySheet";
import { categoryMeta, listCategories, recordsOf } from "@/src/vault/schema";
import { useVault } from "@/src/vault/VaultContext";

export default function Categories() {
  const styles = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { data } = useVault();
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState("");
  const [adding, setAdding] = useState(false);

  const q = query.trim().toLowerCase();
  const shown = listCategories(data).filter((c) => !q || categoryMeta(data, c).title.toLowerCase().includes(q));

  return (
    <View style={styles.screen}>
      <ScreenBackground />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 12, paddingBottom: 32 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <View style={styles.headerSide} />
          <Text style={styles.title}>Categories</Text>
          <Pressable
            onPress={() => {
              setSearching((s) => !s);
              setQuery("");
            }}
            style={styles.roundBtn}
            hitSlop={8}
            accessibilityLabel={searching ? "Close search" : "Search categories"}
            testID="categories-search"
          >
            <Ionicons name={searching ? "close" : "search"} size={20} color={colors.onSurface} />
          </Pressable>
        </View>

        {searching ? <SearchBar value={query} onChangeText={setQuery} placeholder="Search categories" /> : null}

        {!q ? (
          <Pressable onPress={() => router.navigate("/(tabs)/more")} testID="categories-banner">
            <LinearGradient colors={brandGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.banner}>
              <View style={styles.bannerIcon}>
                <Ionicons name="shield-checkmark" size={30} color="#FFFFFF" />
              </View>
              <Text style={styles.bannerText}>Keep Your Vault{"\n"}Safe & Secure</Text>
              <Ionicons name="chevron-forward" size={22} color="#FFFFFF" />
            </LinearGradient>
          </Pressable>
        ) : null}

        <View style={styles.grid}>
          {shown.map((c) => {
            const meta = categoryMeta(data, c);
            return (
              <Pressable
                key={c}
                onPress={() => router.push({ pathname: "/category", params: { category: c } })}
                style={({ pressed }) => [styles.tile, pressed && { opacity: 0.8 }]}
                testID={`category-tile-${c}`}
              >
                <IconTile icon={meta.icon} tint={meta.tint} size={50} />
                <Text style={styles.tileTitle} numberOfLines={2}>
                  {meta.title}
                </Text>
                <Text style={styles.tileCount}>{recordsOf(data, c).length}</Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable
          onPress={() => setAdding(true)}
          style={({ pressed }) => [styles.addCategory, pressed && { opacity: 0.8 }]}
          accessibilityRole="button"
          accessibilityLabel="Add category"
          testID="categories-add"
        >
          <Ionicons name="add-circle-outline" size={24} color={colors.brandPrimary} />
          <Text style={styles.addCategoryText}>Add Category</Text>
        </Pressable>

        <View style={styles.info}>
          <Ionicons name="shield-checkmark" size={40} color={colors.success} />
          <Text style={styles.infoText}>Your data is encrypted and stored securely on your device.</Text>
        </View>
      </ScrollView>

      <AddCategorySheet
        visible={adding}
        onClose={() => setAdding(false)}
        onCreated={(id) => router.push({ pathname: "/category", params: { category: id } })}
      />
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { paddingHorizontal: 18, gap: 16 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  headerSide: { width: 40 },
  title: { color: colors.onSurface, fontFamily: fonts.bold, fontSize: 22 },
  roundBtn: { ...glassStyle(colors), width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  banner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    borderRadius: 22,
    padding: 18,
    boxShadow: "0 12px 28px rgba(37,99,235,0.3)",
  } as any,
  bannerIcon: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.35)",
    alignItems: "center",
    justifyContent: "center",
  },
  bannerText: { flex: 1, color: "#FFFFFF", fontFamily: fonts.semibold, fontSize: 16, lineHeight: 22 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  tile: {
    ...glassStyle(colors),
    flexBasis: "46%",
    flexGrow: 1,
    borderRadius: 22,
    paddingVertical: 18,
    paddingHorizontal: 10,
    alignItems: "center",
    gap: 8,
  },
  tileTitle: { color: colors.onSurface, fontFamily: fonts.semibold, fontSize: 15, textAlign: "center" },
  tileCount: { color: colors.muted, fontFamily: fonts.semibold, fontSize: 14 },
  addCategory: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: colors.brandSecondary,
    borderRadius: 18,
    paddingVertical: 16,
    backgroundColor: colors.brandTertiary,
  },
  addCategoryText: { color: colors.brandPrimary, fontFamily: fonts.semibold, fontSize: 15 },
  info: { ...glassStyle(colors), flexDirection: "row", alignItems: "center", gap: 14, borderRadius: 22, padding: 18 },
  infoText: { flex: 1, color: colors.onSurfaceTertiary, fontFamily: fonts.medium, fontSize: 14, lineHeight: 20 },
}));
