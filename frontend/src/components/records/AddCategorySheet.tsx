import { Ionicons } from "@react-native-vector-icons/ionicons";
import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { FrameModal } from "@/src/components/shared/FrameModal";
import { GradientButton } from "@/src/components/shared/ui";
import { makeStyles, useTheme } from "@/src/theme";
import { fonts } from "@/src/typography";
import { CATEGORY_NAME_MAX, CUSTOM_CATEGORY_ICONS, CUSTOM_CATEGORY_TINTS } from "@/src/vault/schema";
import { useVault } from "@/src/vault/VaultContext";

/** Sheet for creating a user category: name, icon and colour. Calls onCreated with the new id. */
export function AddCategorySheet({ visible, onClose, onCreated }: { visible: boolean; onClose: () => void; onCreated: (id: string) => void }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { addCategory } = useVault();
  const [title, setTitle] = useState("");
  const [icon, setIcon] = useState(CUSTOM_CATEGORY_ICONS[0]);
  const [tint, setTint] = useState(CUSTOM_CATEGORY_TINTS[0]);
  const [error, setError] = useState("");

  const close = () => {
    setTitle("");
    setIcon(CUSTOM_CATEGORY_ICONS[0]);
    setTint(CUSTOM_CATEGORY_TINTS[0]);
    setError("");
    onClose();
  };

  const create = async () => {
    const res = await addCategory({ title, icon, tint });
    if (!res.ok || !res.id) return setError(res.message);
    close();
    onCreated(res.id);
  };

  return (
    <FrameModal visible={visible} transparent animationType="fade" onRequestClose={close}>
      <Pressable style={styles.backdrop} onPress={close} accessibilityLabel="Close" />
      <KeyboardAvoidingView behavior="padding" style={styles.avoider} pointerEvents="box-none">
        <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]} testID="add-category-sheet">
          <View style={styles.handle} />
          <Text style={styles.title}>New category</Text>

          <Text style={styles.label}>Name</Text>
          <TextInput
            style={[styles.input, error ? { borderColor: colors.error } : null]}
            value={title}
            onChangeText={(v) => {
              setTitle(v);
              setError("");
            }}
            placeholder="e.g. Insurance, Medical, Travel"
            placeholderTextColor={colors.muted}
            maxLength={CATEGORY_NAME_MAX}
            autoFocus
            returnKeyType="done"
            onSubmitEditing={create}
            accessibilityLabel="Category name"
            testID="add-category-name"
          />
          {error ? <Text style={styles.error}>{error}</Text> : null}

          <Text style={styles.label}>Icon</Text>
          <View style={styles.grid}>
            {CUSTOM_CATEGORY_ICONS.map((name) => {
              const active = name === icon;
              return (
                <Pressable
                  key={name}
                  onPress={() => setIcon(name)}
                  style={[styles.iconChoice, active && { borderColor: tint, backgroundColor: `${tint}1F` }]}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={name.replace(/-outline$/, "").replace(/-/g, " ")}
                  testID={`add-category-icon-${name}`}
                >
                  <Ionicons name={name as any} size={22} color={active ? tint : colors.muted} />
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.label}>Colour</Text>
          <View style={styles.swatches}>
            {CUSTOM_CATEGORY_TINTS.map((c) => {
              const active = c === tint;
              return (
                <Pressable
                  key={c}
                  onPress={() => setTint(c)}
                  style={[styles.swatch, { backgroundColor: c }, active && styles.swatchActive]}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={`Colour ${c}`}
                  testID={`add-category-tint-${c}`}
                >
                  {active ? <Ionicons name="checkmark" size={18} color="#FFFFFF" /> : null}
                </Pressable>
              );
            })}
          </View>

          <GradientButton label="Create Category" icon="add" onPress={create} testID="add-category-create" style={{ marginTop: 18 }} />
        </View>
      </KeyboardAvoidingView>
    </FrameModal>
  );
}

const useStyles = makeStyles((colors) => ({
  backdrop: { flex: 1, backgroundColor: colors.backdrop },
  avoider: { position: "absolute", left: 0, right: 0, bottom: 0, top: 0, justifyContent: "flex-end" },
  sheet: {
    backgroundColor: colors.sheet,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: colors.borderStrong, alignSelf: "center", marginBottom: 12 },
  title: { color: colors.onSurface, fontFamily: fonts.bold, fontSize: 19 },
  label: { color: colors.muted, fontFamily: fonts.semibold, fontSize: 12, textTransform: "uppercase", letterSpacing: 0.5, marginTop: 16, marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: colors.onSurface,
    fontFamily: fonts.regular,
    fontSize: 15,
  },
  error: { color: colors.error, fontFamily: fonts.medium, fontSize: 12.5, marginTop: 6 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  iconChoice: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.divider,
    alignItems: "center",
    justifyContent: "center",
  },
  swatches: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  swatch: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center" },
  swatchActive: { borderWidth: 3, borderColor: colors.sheet, outlineWidth: 2, outlineColor: colors.onSurface } as object,
}));
