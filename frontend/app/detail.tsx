import { Ionicons } from "@react-native-vector-icons/ionicons";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Linking, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ConfirmSheet } from "@/src/components/shared/ConfirmSheet";
import { DetailRow } from "@/src/components/records/DetailRow";
import { ScreenBackground } from "@/src/components/shared/ScreenBackground";
import { useToast } from "@/src/components/shared/Toast";
import { GradientButton, IconTile, OutlineButton, SoftButton } from "@/src/components/shared/ui";
import { fonts } from "@/src/typography";
import { goBack } from "@/src/navigation";
import { glass, makeStyles, useTheme } from "@/src/theme";
import { formatCurrency, formatDate, initials } from "@/src/utils/format";
import { CATEGORY_META, Category, CustomField, getFields, getSummary, subtypeLabel } from "@/src/vault/schema";
import { useVault } from "@/src/vault/VaultContext";

const CURRENCY_KEYS = new Set(["balance", "principal", "amount", "currentValue", "emi", "outstanding"]);
// Bare domains ("accounts.google.com") or full URLs; no spaces.
const URL_RE = /^(https?:\/\/)?([\w-]+\.)+[a-z]{2,}(\/\S*)?$/i;

export default function Detail() {
  const styles = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { category, id } = useLocalSearchParams<{ category: Category; id: string }>();
  const { getRecord, deleteRecord, upsertRecord } = useVault();
  const [confirm, setConfirm] = useState(false);

  const record = getRecord(category, id);
  const meta = CATEGORY_META[category];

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

  // Quick actions: the first plain-text field after the title (e.g. username) and the first secret (e.g. password).
  const copyField = mainFields.slice(1).find((f) => f.type === "text");
  const secretField = mainFields.find((f) => f.type === "secret");
  const website = [...mainFields.filter((f) => f.type === "text").map((f) => String(record[f.key])), ...custom.map((f) => f.value)]
    .map((v) => v.trim())
    .find((v) => URL_RE.test(v));

  const formatValue = (key: string, type: string, value: any): string => {
    if (type === "date") return formatDate(value);
    if (type === "number" && CURRENCY_KEYS.has(key)) return formatCurrency(value);
    return String(value);
  };

  const copy = async (label: string, value: string) => {
    await Clipboard.setStringAsync(value);
    if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    toast.show(`${label} copied`, "success");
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

        <View style={styles.actions}>
          {copyField ? (
            <GradientButton
              label={`Copy ${copyField.label.replace(/^Email or /, "")}`}
              icon="copy-outline"
              onPress={() => copy(copyField.label, String(record[copyField.key]))}
              testID="detail-copy-primary"
            />
          ) : null}
          {secretField ? (
            <SoftButton
              label={`Copy ${secretField.label}`}
              icon="copy-outline"
              onPress={() => copy(secretField.label, String(record[secretField.key]))}
              testID="detail-copy-secret"
            />
          ) : null}
          {website ? (
            <OutlineButton
              label="Open Website"
              icon="open-outline"
              onPress={() => Linking.openURL(/^https?:\/\//i.test(website) ? website : `https://${website}`)}
              testID="detail-open-website"
            />
          ) : null}
        </View>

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

        <SoftButton
          label={record.favorite ? "Remove from Favorites" : "Add to Favorites"}
          icon={record.favorite ? "star" : "star-outline"}
          tint="#F59E0B"
          onPress={toggleFavorite}
          testID="detail-favorite"
        />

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
    ...glass,
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.85)",
    marginBottom: 6,
  },
  heroInitials: { fontFamily: fonts.bold, fontSize: 32 },
  heroTitle: { color: colors.onSurface, fontFamily: fonts.bold, fontSize: 26, textAlign: "center" },
  heroSub: { color: colors.onSurfaceTertiary, fontFamily: fonts.regular, fontSize: 15, textAlign: "center" },
  pill: { backgroundColor: colors.brandTertiary, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 5, marginTop: 4 },
  pillText: { color: colors.brandPrimary, fontFamily: fonts.semibold, fontSize: 12 },
  card: { ...glass, borderRadius: 22, paddingHorizontal: 16, paddingVertical: 4 },
  actions: { gap: 12 },
  infoRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12 },
  infoLabel: { color: colors.muted, fontFamily: fonts.medium, fontSize: 12.5 },
  infoValue: { color: colors.onSurface, fontFamily: fonts.semibold, fontSize: 15, marginTop: 2 },
  footer: { color: colors.muted, fontFamily: fonts.regular, fontSize: 12, textAlign: "center", marginTop: 4 },
}));
