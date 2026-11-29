import { Ionicons } from "@react-native-vector-icons/ionicons";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ChipRow } from "@/src/components/records/ChipRow";
import { ConfirmSheet } from "@/src/components/shared/ConfirmSheet";
import { EmptyState } from "@/src/components/shared/EmptyState";
import { GradientButton } from "@/src/components/shared/ui";
import { useToast } from "@/src/components/shared/Toast";
import { RecordCard } from "@/src/components/records/RecordCard";
import { ScreenBackground } from "@/src/components/shared/ScreenBackground";
import { SearchBar } from "@/src/components/shared/SearchBar";
import { fonts } from "@/src/typography";
import { glassStyle, makeStyles, useTheme } from "@/src/theme";
import { goBack } from "@/src/navigation";
import { categoryMeta, CategoryId, getFields, getSummary, isBuiltinCategory, recordsOf, subtypesOf, VaultRecord } from "@/src/vault/schema";
import { useVault } from "@/src/vault/VaultContext";

function searchableText(category: CategoryId, rec: VaultRecord): string {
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

export function CategoryScreen({ category, showBack }: { category: CategoryId; showBack?: boolean }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { data, lock, deleteCategory } = useVault();
  const toast = useToast();
  const meta = categoryMeta(data, category);
  const subtypes = subtypesOf(category);
  const custom = !isBuiltinCategory(category);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Outside the tab navigator (showBack) there's no tab bar eating into the
  // bottom inset, so use it directly instead of the tab-bar-aware offsets.
  const bottomChrome = showBack ? insets.bottom : 0;

  const [query, setQuery] = useState("");
  const [subtype, setSubtype] = useState<string>("all");

  const records = recordsOf(data, category);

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
          {custom ? (
            <Pressable
              onPress={() => setConfirmDelete(true)}
              style={styles.lockBtn}
              hitSlop={8}
              testID="category-delete"
              accessibilityRole="button"
              accessibilityLabel={`Delete ${meta.title} category`}
            >
              <Ionicons name="trash-outline" size={20} color={colors.error} />
            </Pressable>
          ) : (
            <Pressable onPress={lock} style={styles.lockBtn} hitSlop={8} testID="lock-button" accessibilityLabel="Lock vault">
              <Ionicons name="lock-closed-outline" size={20} color={colors.brandPrimary} />
            </Pressable>
          )}
        </View>
        <SearchBar value={query} onChangeText={setQuery} placeholder={`Search ${meta.title.toLowerCase()}`} />
      </View>

      {subtypes.length > 0 ? <ChipRow items={chips} selected={subtype} onSelect={setSubtype} /> : null}

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.list,
          { paddingTop: subtypes.length > 0 ? 4 : 12, paddingBottom: bottomChrome + 32 },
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
        ListFooterComponent={
          filtered.length > 0 ? (
            <GradientButton label={`Add ${meta.singular}`} icon="add" onPress={addRecord} testID="category-add" style={styles.addBtn} />
          ) : undefined
        }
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

      <ConfirmSheet
        visible={confirmDelete}
        destructive
        icon="trash-outline"
        title={`Delete “${meta.title}”?`}
        message={records.length ? `This also deletes its ${records.length} item${records.length === 1 ? "" : "s"}. This cannot be undone.` : "This removes the empty category."}
        confirmLabel="Delete Category"
        onConfirm={async () => {
          setConfirmDelete(false);
          await deleteCategory(category);
          toast.show(`${meta.title} deleted`, "success");
          goBack("/(tabs)/categories");
        }}
        onCancel={() => setConfirmDelete(false)}
      />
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
  addBtn: { marginTop: 18, alignSelf: "center", minWidth: 220 },
}));
