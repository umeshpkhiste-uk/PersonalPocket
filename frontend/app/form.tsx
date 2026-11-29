import { Ionicons } from "@react-native-vector-icons/ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { Platform, Pressable, Text, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";

import { CustomFieldRow } from "@/src/components/records/CustomFieldRow";
import { Field } from "@/src/components/records/Field";
import { ScreenBackground } from "@/src/components/shared/ScreenBackground";
import { GradientButton, OutlineButton } from "@/src/components/shared/ui";
import { useToast } from "@/src/components/shared/Toast";
import { fonts } from "@/src/typography";
import { goBack } from "@/src/navigation";
import { brandGradient, glassStyle, makeStyles, useTheme } from "@/src/theme";
import { genId } from "@/src/utils/helpers";
import { categoryMeta, CategoryId, CustomField, getFields, subtypesOf, VaultRecord } from "@/src/vault/schema";
import { useVault } from "@/src/vault/VaultContext";

export default function Form() {
  const styles = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const params = useLocalSearchParams<{ category: CategoryId; subtype?: string; id?: string }>();
  const category = params.category;
  const { data, getRecord, upsertRecord } = useVault();
  const meta = categoryMeta(data, category);
  const subtypes = subtypesOf(category);

  const editing = Boolean(params.id);
  const existing = editing ? getRecord(category, params.id!) : undefined;

  const [subtype, setSubtype] = useState<string>(existing?.subtype ?? params.subtype ?? subtypes[0]?.value ?? "");
  const [values, setValues] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    if (existing) {
      for (const [k, v] of Object.entries(existing)) {
        if (["id", "createdAt", "updatedAt", "subtype", "customFields"].includes(k)) continue;
        init[k] = v == null ? "" : String(v);
      }
    }
    return init;
  });
  const [customFields, setCustomFields] = useState<CustomField[]>(
    () => existing?.customFields ?? [],
  );
  const [touchedSave, setTouchedSave] = useState(false);

  const fields = useMemo(() => getFields(category, subtype), [category, subtype]);
  const requiredKey = fields[0].key;

  const setValue = (key: string, value: string) => setValues((p) => ({ ...p, [key]: value }));

  const addCustomField = () => setCustomFields((p) => [...p, { key: genId(), label: "", value: "" }]);
  const updateCustomField = (key: string, patch: Partial<Pick<CustomField, "label" | "value">>) =>
    setCustomFields((p) => p.map((f) => (f.key === key ? { ...f, ...patch } : f)));
  const removeCustomField = (key: string) => setCustomFields((p) => p.filter((f) => f.key !== key));

  const save = () => {
    setTouchedSave(true);
    if (!values[requiredKey] || values[requiredKey].trim() === "") {
      toast.show(`${fields[0].label} is required`, "error");
      return;
    }
    const record: VaultRecord = {
      id: existing?.id ?? genId(),
      subtype: subtypes.length ? subtype : undefined,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      // Form only edits schema fields; keep the favorite flag set from the detail screen.
      ...(existing?.favorite ? { favorite: true } : {}),
    };
    for (const f of fields) {
      const v = values[f.key];
      if (v !== undefined && v !== "") record[f.key] = v;
    }
    const cleanedCustomFields = customFields
      .map((f) => ({ ...f, label: f.label.trim(), value: f.value.trim() }))
      .filter((f) => f.label !== "" || f.value !== "");
    if (cleanedCustomFields.length) record.customFields = cleanedCustomFields;
    upsertRecord(category, record);
    if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    toast.show(editing ? `${meta.singular} updated` : `${meta.singular} added`, "success");
    goBack();
  };

  return (
    <View style={styles.screen}>
      <ScreenBackground />
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={() => goBack()} style={styles.iconBtn} hitSlop={8} testID="form-close" accessibilityLabel="Back">
          <Ionicons name="arrow-back" size={24} color={colors.onSurface} />
        </Pressable>
        <Text style={styles.headerTitle}>
          {editing ? `Edit ${meta.singular}` : `Add ${meta.singular}`}
        </Text>
        <View style={styles.iconBtn} />
      </View>

      <KeyboardAwareScrollView
        contentContainerStyle={[styles.content, { paddingBottom: 40 }]}
        showsVerticalScrollIndicator={false}
        bottomOffset={20}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.hero}>
          <LinearGradient colors={brandGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.heroIcon}>
            <Ionicons name={editing ? "create-outline" : "add"} size={editing ? 30 : 36} color="#FFFFFF" />
          </LinearGradient>
          <Text style={styles.heroText}>Save your {meta.singular.toLowerCase()} details securely</Text>
        </View>

        {subtypes.length > 0 && !editing ? (
          <View style={styles.typeWrap}>
            <Text style={styles.typeLabel}>Type</Text>
            <View style={styles.typeRow}>
              {subtypes.map((s) => {
                const active = s.value === subtype;
                return (
                  <Pressable
                    key={s.value}
                    onPress={() => setSubtype(s.value)}
                    style={[styles.typeChip, active && styles.typeChipActive]}
                    testID={`type-chip-${s.value}`}
                  >
                    <Ionicons name={s.icon as any} size={16} color={active ? colors.onBrandPrimary : colors.brandSecondary} />
                    <Text style={[styles.typeChipText, active && styles.typeChipTextActive]}>{s.label}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ) : null}

        <View style={styles.fields}>
          {fields.map((f) => (
            <Field
              key={f.key}
              field={f}
              value={values[f.key] ?? ""}
              onChange={(v) => setValue(f.key, v)}
              error={touchedSave && f.key === requiredKey && !values[f.key]}
            />
          ))}
        </View>

        <View style={styles.customSection}>
          <Text style={styles.typeLabel}>Custom Fields</Text>
          {customFields.map((f) => (
            <CustomFieldRow
              key={f.key}
              field={f}
              onChange={(patch) => updateCustomField(f.key, patch)}
              onRemove={() => removeCustomField(f.key)}
            />
          ))}
          <Pressable onPress={addCustomField} style={styles.addFieldBtn} testID="add-custom-field">
            <Ionicons name="add-circle-outline" size={18} color={colors.brandPrimary} />
            <Text style={styles.addFieldText}>Add Field</Text>
          </Pressable>
        </View>
      </KeyboardAwareScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
        <GradientButton
          label={editing ? `Update ${meta.singular}` : `Save ${meta.singular}`}
          icon="lock-closed"
          onPress={save}
          testID="form-save"
        />
        <OutlineButton label="Cancel" onPress={() => goBack()} testID="form-cancel" />
      </View>
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  screen: { flex: 1, backgroundColor: colors.surface },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingBottom: 4,
  },
  iconBtn: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  headerTitle: { color: colors.onSurface, fontFamily: fonts.bold, fontSize: 20 },
  hero: { alignItems: "center", gap: 12, paddingTop: 4 },
  heroIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 10px 24px rgba(37,99,235,0.35)",
  } as any,
  heroText: { color: colors.onSurfaceTertiary, fontFamily: fonts.medium, fontSize: 15, textAlign: "center" },
  content: { padding: 16, gap: 18 },
  typeWrap: { gap: 10 },
  typeLabel: { color: colors.onSurfaceTertiary, fontFamily: fonts.semibold, fontSize: 13 },
  typeRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  typeChip: {
    ...glassStyle(colors),
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    height: 38,
    borderRadius: 999,
  },
  typeChipActive: { backgroundColor: colors.brandPrimary, borderColor: colors.brandPrimary },
  typeChipText: { color: colors.onSurfaceTertiary, fontFamily: fonts.medium, fontSize: 14 },
  typeChipTextActive: { color: colors.onBrandPrimary },
  fields: { gap: 16 },
  customSection: { gap: 12 },
  addFieldBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.brandSecondary,
    borderStyle: "dashed",
    backgroundColor: colors.dashedFill,
  },
  addFieldText: { color: colors.brandPrimary, fontFamily: fonts.semibold, fontSize: 14 },
  footer: {
    ...glassStyle(colors),
    borderWidth: 0,
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 10,
  },
}));
