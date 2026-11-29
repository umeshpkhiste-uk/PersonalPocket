import { Ionicons } from "@react-native-vector-icons/ionicons";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ScreenBackground } from "@/src/components/shared/ScreenBackground";
import { SearchBar } from "@/src/components/shared/SearchBar";
import { IconTile } from "@/src/components/shared/ui";
import { fonts } from "@/src/typography";
import { glassStyle, makeStyles, useTheme } from "@/src/theme";
import { AddCategorySheet } from "@/src/components/records/AddCategorySheet";
import { DeleteCategorySheet } from "@/src/components/records/DeleteCategorySheet";
import { categoryMeta, CategoryId, listCategories, recordsOf } from "@/src/vault/schema";
import { useVault } from "@/src/vault/VaultContext";

export default function Categories() {
  const styles = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { data } = useVault();
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState("");
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState<CategoryId | null>(null);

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
                <Pressable
                  onPress={() => setDeleting(c)}
                  style={({ pressed }) => [styles.tileDelete, pressed && { opacity: 0.6 }]}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel={`Delete ${meta.title} category`}
                  testID={`category-delete-${c}`}
                >
                  <Ionicons name="trash-outline" size={17} color={colors.error} />
                </Pressable>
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

      </ScrollView>

      <AddCategorySheet
        visible={adding}
        onClose={() => setAdding(false)}
        onCreated={(id) => router.push({ pathname: "/category", params: { category: id } })}
      />
      <DeleteCategorySheet category={deleting} onClose={() => setDeleting(null)} />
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
  tileDelete: {
    position: "absolute",
    right: 8,
    bottom: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.dangerSoft,
  },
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
}));
