import { Ionicons } from "@react-native-vector-icons/ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, Platform, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ChipRow } from "@/src/components/records/ChipRow";
import { EmptyState } from "@/src/components/shared/EmptyState";
import { RecordCard } from "@/src/components/records/RecordCard";
import { ScreenBackground } from "@/src/components/shared/ScreenBackground";
import { SearchBar } from "@/src/components/shared/SearchBar";
import { fonts } from "@/src/typography";
import { brandGradient, glassStyle, makeStyles, useTheme } from "@/src/theme";
import { goBack, usesNativeTabs } from "@/src/navigation";
import {
  CATEGORY_META,
  Category,
  getFields,
  getSummary,
  SUBTYPES,
  VaultRecord,
} from "@/src/vault/schema";
import { useVault } from "@/src/vault/VaultContext";

function searchableText(category: Category, rec: VaultRecord): string {
  const parts: string[] = [];
  const fields = getFields(category, rec.subtype);
  for (const f of fields) {
    if (f.type === "secret") continue;
    const v = rec[f.key];
    if (v) parts.push(String(v));
  }
  const s = getSummary(category, rec);
  parts.push(s.title, s.subtitle);
  return parts.join(" ").toLowerCase();
}

export function CategoryScreen({ category, showBack }: { category: Category; showBack?: boolean }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { data, lock } = useVault();
  const meta = CATEGORY_META[category];
  const subtypes = SUBTYPES[category];

  // Outside the tab navigator (showBack) there's no tab bar eating into the
  // bottom inset, so use it directly instead of the tab-bar-aware offsets.
  const bottomChrome = showBack ? insets.bottom : usesNativeTabs ? insets.bottom : 0;

  const [query, setQuery] = useState("");
  const [subtype, setSubtype] = useState<string>("all");

  const records = data?.[category] ?? [];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return records.filter((r) => {
      if (subtype !== "all" && r.subtype !== subtype) return false;
      if (q && !searchableText(category, r).includes(q)) return false;
      return true;
    });
  }, [records, query, subtype, category]);

  const iconFor = (rec: VaultRecord) =>
    subtypes.find((s) => s.value === rec.subtype)?.icon ?? meta.icon;

  const addRecord = () => {
    const chosen = subtype !== "all" ? subtype : subtypes[0]?.value;
    router.push({ pathname: "/form", params: { category, subtype: chosen ?? "" } });
  };

  const chips = [{ value: "all", label: "All" }, ...subtypes.map((s) => ({ value: s.value, label: s.label }))];

  return (
    <View style={styles.screen}>
      <ScreenBackground />
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <View style={styles.titleRow}>
          {showBack ? (
            <Pressable onPress={() => goBack("/(tabs)/categories")} style={styles.lockBtn} hitSlop={8} testID="category-back">
              <Ionicons name="arrow-back" size={22} color={colors.onSurface} />
            </Pressable>
          ) : null}
          <Text style={[styles.title, showBack && styles.titleWithBack]}>{meta.title}</Text>
          <Pressable onPress={lock} style={styles.lockBtn} hitSlop={8} testID="lock-button">
            <Ionicons name="lock-closed-outline" size={20} color={colors.brandPrimary} />
          </Pressable>
        </View>
        <SearchBar value={query} onChangeText={setQuery} placeholder={`Search ${meta.title.toLowerCase()}`} />
      </View>

      {subtypes.length > 0 ? <ChipRow items={chips} selected={subtype} onSelect={setSubtype} /> : null}

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.list,
          { paddingTop: subtypes.length > 0 ? 4 : 12, paddingBottom: bottomChrome + 110 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        renderItem={({ item }) => (
          <RecordCard
            category={category}
            record={item}
            icon={iconFor(item)}
            onPress={() => router.push({ pathname: "/detail", params: { category, id: item.id } })}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon={query ? "search-outline" : meta.icon}
            title={query ? "No matches" : `No ${meta.title.toLowerCase()} yet`}
            message={
              query
                ? "Try a different search term."
                : `Add your first ${meta.singular.toLowerCase()} to keep it safe and organized.`
            }
            actionLabel={query ? undefined : `Add ${meta.singular}`}
            onAction={query ? undefined : addRecord}
          />
        }
      />

      <Pressable
        onPress={addRecord}
        style={[
          styles.fab,
          {
            bottom: showBack
              ? insets.bottom + 16
              : usesNativeTabs
                ? insets.bottom + 16
                : Platform.OS === "web"
                  ? 16 + 64
                  : 16,
          },
        ]}
        testID="add-record-fab"
      >
        <LinearGradient colors={brandGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.fabInner}>
          <Ionicons name="add" size={30} color="#FFFFFF" />
        </LinearGradient>
      </Pressable>
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  screen: { flex: 1, backgroundColor: colors.surface },
  header: { paddingHorizontal: 16, paddingBottom: 12, gap: 14 },
  titleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  title: { color: colors.onSurface, fontFamily: fonts.bold, fontSize: 30 },
  titleWithBack: { flex: 1, fontSize: 22 },
  lockBtn: {
    ...glassStyle(colors),
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  list: { paddingHorizontal: 16 },
  fab: { position: "absolute", right: 20, borderRadius: 30, boxShadow: "0 10px 24px rgba(37,99,235,0.4)" } as any,
  fabInner: { width: 60, height: 60, borderRadius: 30, alignItems: "center", justifyContent: "center" },
}));
