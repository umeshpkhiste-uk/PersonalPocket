import { Ionicons } from "@react-native-vector-icons/ionicons";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Linking, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ConfirmSheet } from "@/src/components/shared/ConfirmSheet";
import { DetailRow } from "@/src/components/records/DetailRow";
import { ScreenBackground } from "@/src/components/shared/ScreenBackground";
import { useToast } from "@/src/components/shared/Toast";
import { IconTile, OutlineButton } from "@/src/components/shared/ui";
import { fonts } from "@/src/typography";
import { goBack } from "@/src/navigation";
import { glassStyle, makeStyles, useTheme } from "@/src/theme";
import { formatCurrency, formatDate, initials } from "@/src/utils/format";
import { isWebsite, toWebUrl } from "@/src/utils/validators";
import { categoryMeta, CategoryId, CustomField, getFields, getSummary, subtypeLabel } from "@/src/vault/schema";
import { useVault } from "@/src/vault/VaultContext";

const CURRENCY_KEYS = new Set(["balance", "principal", "amount", "currentValue", "emi", "outstanding"]);

export default function Detail() {
  const styles = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { category, id } = useLocalSearchParams<{ category: CategoryId; id: string }>();
  const { data, getRecord, deleteRecord, upsertRecord } = useVault();
  const [confirm, setConfirm] = useState(false);

  const record = getRecord(category, id);
  const meta = categoryMeta(data, category);

  if (!record) {
    return (
      <View style={[styles.screen, styles.center]}>
        <ScreenBackground />
        <Text style={styles.missing}>Record not found.</Text>
        <Pressable onPress={() => goBack()} testID="detail-back-missing">
          <Text style={styles.link}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  const summary = getSummary(category, record);
  const allFields = getFields(category, record.subtype).filter((f) => {
    const v = record[f.key];
    return v !== undefined && v !== null && String(v).trim() !== "";
  });
  const mainFields = allFields.filter((f) => f.type !== "multiline");
  const longFields = allFields.filter((f) => f.type === "multiline");
  const custom = (record.customFields as CustomField[] | undefined) ?? [];

  const website = [...mainFields.filter((f) => f.type === "text").map((f) => String(record[f.key])), ...custom.map((f) => f.value)]
    .map((v) => v.trim())
    .find(isWebsite);

  const formatValue = (key: string, type: string, value: any): string => {
    if (type === "date") return formatDate(value);
    if (type === "number" && CURRENCY_KEYS.has(key)) return formatCurrency(value);
    return String(value);
  };

  const toggleFavorite = async () => {
    await upsertRecord(category, { ...record, favorite: !record.favorite });
    toast.show(record.favorite ? "Removed from favorites" : "Added to favorites", "success");
  };

  const onDelete = async () => {
    setConfirm(false);
    await deleteRecord(category, id);
    toast.show(`${meta.singular} deleted`, "success");
    goBack();
  };

  return (
    <View style={styles.screen}>
      <ScreenBackground />
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={() => goBack()} style={styles.iconBtn} hitSlop={8} testID="detail-back" accessibilityLabel="Back">
          <Ionicons name="arrow-back" size={24} color={colors.onSurface} />
        </Pressable>
        <View style={styles.headerActions}>
          <Pressable
            onPress={toggleFavorite}
            style={styles.iconBtn}
            hitSlop={8}
            testID="detail-favorite"
            accessibilityRole="button"
            accessibilityLabel={record.favorite ? "Remove from favorites" : "Add to favorites"}
            accessibilityState={{ selected: !!record.favorite }}
          >
            <Ionicons name={record.favorite ? "star" : "star-outline"} size={22} color={record.favorite ? "#F59E0B" : colors.onSurface} />
          </Pressable>
          <Pressable
            onPress={() => router.push({ pathname: "/form", params: { category, id, subtype: record.subtype ?? "" } })}
            style={styles.iconBtn}
            hitSlop={8}
            testID="detail-edit"
            accessibilityLabel="Edit"
          >
            <Ionicons name="pencil" size={21} color={colors.onSurface} />
          </Pressable>
          <Pressable onPress={() => setConfirm(true)} style={styles.iconBtn} hitSlop={8} testID="detail-delete" accessibilityLabel="Delete">
            <Ionicons name="trash-outline" size={21} color={colors.error} />
          </Pressable>
        </View>
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={styles.heroBadge}>
            {category === "credentials" ? (
              <Text style={[styles.heroInitials, { color: meta.tint }]}>{initials(summary.title)}</Text>
            ) : (
              <Ionicons name={meta.icon as any} size={38} color={meta.tint} />
            )}
          </View>
          <Text style={styles.heroTitle}>{summary.title}</Text>
          {summary.subtitle ? <Text style={styles.heroSub}>{summary.subtitle}</Text> : null}
          {record.subtype ? (
            <View style={styles.pill}>
              <Text style={styles.pillText}>{subtypeLabel(category, record.subtype)}</Text>
            </View>
          ) : null}
        </View>

        {mainFields.length || custom.length ? (
          <View style={styles.card}>
            {mainFields.map((f) => (
              <DetailRow
                key={f.key}
                label={f.label}
                value={formatValue(f.key, f.type, record[f.key])}
                secret={f.type === "secret"}
              />
            ))}
            {custom.map((f) => (
              <DetailRow key={f.key} label={f.label || "Field"} value={f.value} />
            ))}
          </View>
        ) : null}

        {website ? (
          <View style={styles.actions}>
            <OutlineButton
              label="Open Website"
              icon="open-outline"
              onPress={() => Linking.openURL(toWebUrl(website))}
              testID="detail-open-website"
            />
          </View>
        ) : null}

        <View style={styles.card}>
          {longFields.map((f) => (
            <View key={f.key} style={styles.infoRow}>
              <IconTile icon="document-text-outline" tint={colors.brandPrimary} size={38} />
              <View style={{ flex: 1 }}>
                <Text style={styles.infoLabel}>{f.label}</Text>
                <Text style={styles.infoValue}>{String(record[f.key])}</Text>
              </View>
            </View>
          ))}
          <View style={styles.infoRow}>
            <IconTile icon="calendar-outline" tint={colors.brandPrimary} size={38} />
            <View style={{ flex: 1 }}>
              <Text style={styles.infoLabel}>Added On</Text>
              <Text style={styles.infoValue}>{formatDate(record.createdAt)}</Text>
            </View>
          </View>
        </View>

        <Text style={styles.footer}>Stored encrypted on this device · Updated {formatDate(record.updatedAt)}</Text>
      </ScrollView>

      <ConfirmSheet
        visible={confirm}
        destructive
        icon="trash-outline"
        title={`Delete this ${meta.singular.toLowerCase()}?`}
        message="This permanently removes the record from your vault. This cannot be undone."
        confirmLabel="Delete"
        onConfirm={onDelete}
        onCancel={() => setConfirm(false)}
      />
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  screen: { flex: 1, backgroundColor: colors.surface },
  center: { alignItems: "center", justifyContent: "center", gap: 12 },
  missing: { color: colors.onSurface, fontFamily: fonts.medium, fontSize: 16 },
  link: { color: colors.brandPrimary, fontFamily: fonts.semibold, fontSize: 15 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 12, paddingBottom: 4 },
  headerActions: { flexDirection: "row", gap: 4 },
  iconBtn: { width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center" },
  content: { paddingHorizontal: 18, gap: 16 },
  hero: { alignItems: "center", gap: 6, paddingTop: 4 },
  heroBadge: {
    ...glassStyle(colors),
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.glassStrong,
    marginBottom: 6,
  },
  heroInitials: { fontFamily: fonts.bold, fontSize: 32 },
  heroTitle: { color: colors.onSurface, fontFamily: fonts.bold, fontSize: 26, textAlign: "center" },
  heroSub: { color: colors.onSurfaceTertiary, fontFamily: fonts.regular, fontSize: 15, textAlign: "center" },
  pill: { backgroundColor: colors.brandTertiary, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 5, marginTop: 4 },
  pillText: { color: colors.brandPrimary, fontFamily: fonts.semibold, fontSize: 12 },
  card: { ...glassStyle(colors), borderRadius: 22, paddingHorizontal: 16, paddingVertical: 4 },
  actions: { gap: 12 },
  infoRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12 },
  infoLabel: { color: colors.muted, fontFamily: fonts.medium, fontSize: 12.5 },
  infoValue: { color: colors.onSurface, fontFamily: fonts.semibold, fontSize: 15, marginTop: 2 },
  footer: { color: colors.muted, fontFamily: fonts.regular, fontSize: 12, textAlign: "center", marginTop: 4 },
}));
