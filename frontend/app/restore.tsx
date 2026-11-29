import { Ionicons } from "@react-native-vector-icons/ionicons";
import { useState } from "react";
import { ActivityIndicator, Platform, Pressable, Text, TextInput, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ScreenBackground } from "@/src/components/shared/ScreenBackground";
import { useToast } from "@/src/components/shared/Toast";
import { GradientButton, IconTile, OutlineButton, SoftButton } from "@/src/components/shared/ui";
import { fonts } from "@/src/typography";
import { goBack } from "@/src/navigation";
import { glassStyle, makeStyles, useTheme } from "@/src/theme";
import { isValidPin, sanitizePin } from "@/src/utils/validators";
import { useVault } from "@/src/vault/VaultContext";

export default function Restore() {
  const styles = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { restoreBackup } = useVault();

  const [text, setText] = useState("");
  const [fileName, setFileName] = useState("");
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Web only: native has no file picker installed, so there the backup is pasted instead.
  const pickFile = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      setText(await file.text());
      setFileName(file.name);
      setError("");
    };
    input.click();
  };

  const onRestore = async () => {
    if (!text.trim()) return setError("Choose or paste a backup first.");
    if (!isValidPin(pin)) return setError("Enter the 6-digit PIN that was used when this backup was made.");
    setBusy(true);
    const res = await restoreBackup(text, pin);
    setBusy(false);
    if (!res.ok) return setError(res.message);
    toast.show(res.message, "success");
    goBack("/(tabs)/more");
  };

  return (
    <View style={styles.screen}>
      <ScreenBackground />
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={() => goBack("/(tabs)/more")} style={styles.iconBtn} hitSlop={8} accessibilityLabel="Back" testID="restore-back">
          <Ionicons name="arrow-back" size={24} color={colors.onSurface} />
        </Pressable>
        <Text style={styles.headerTitle}>Restore Backup</Text>
        <View style={styles.iconBtn} />
      </View>

      <KeyboardAwareScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]}
        keyboardShouldPersistTaps="handled"
        bottomOffset={20}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.intro}>
          <IconTile icon="cloud-download-outline" tint={colors.brandPrimary} size={64} />
          <Text style={styles.introText}>
            Bring back items from an encrypted PersonalPocket backup. New items are added; items you already have are only
            replaced if the backup copy is newer.
          </Text>
        </View>

        {Platform.OS === "web" ? (
          <SoftButton
            label={fileName ? `Selected: ${fileName}` : "Choose Backup File"}
            icon="document-attach-outline"
            onPress={pickFile}
            testID="restore-pick-file"
          />
        ) : null}

        <View style={styles.card}>
          <Text style={styles.label}>{Platform.OS === "web" ? "…or paste backup contents" : "Paste backup contents"}</Text>
          <TextInput
            style={styles.textArea}
            value={text}
            onChangeText={(v) => {
              setText(v);
              setFileName("");
              setError("");
            }}
            placeholder='{"app": "PersonalPocket", ...}'
            placeholderTextColor={colors.muted}
            multiline
            autoCapitalize="none"
            autoCorrect={false}
            testID="restore-text"
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Backup PIN</Text>
          <TextInput
            style={styles.pinInput}
            value={pin}
            onChangeText={(v) => {
              setPin(sanitizePin(v));
              setError("");
            }}
            placeholder="6-digit PIN used when the backup was made"
            placeholderTextColor={colors.muted}
            keyboardType="number-pad"
            secureTextEntry
            maxLength={6}
            testID="restore-pin"
          />
        </View>

        {error ? (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle" size={18} color={colors.error} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {busy ? (
          <ActivityIndicator color={colors.brandPrimary} style={{ height: 52 }} />
        ) : (
          <GradientButton label="Restore Backup" icon="refresh" onPress={onRestore} testID="restore-submit" />
        )}
        <OutlineButton label="Cancel" onPress={() => goBack("/(tabs)/more")} />
      </KeyboardAwareScrollView>
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  screen: { flex: 1, backgroundColor: colors.surface },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 12, paddingBottom: 4 },
  iconBtn: { width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center" },
  headerTitle: { color: colors.onSurface, fontFamily: fonts.bold, fontSize: 20 },
  content: { paddingHorizontal: 18, gap: 14 },
  intro: { alignItems: "center", gap: 12, paddingVertical: 6 },
  introText: { color: colors.onSurfaceTertiary, fontFamily: fonts.regular, fontSize: 14, lineHeight: 20, textAlign: "center" },
  card: { ...glassStyle(colors), borderRadius: 18, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 6, gap: 4 },
  label: { color: colors.onSurface, fontFamily: fonts.semibold, fontSize: 14 },
  textArea: {
    minHeight: 110,
    color: colors.onSurface,
    fontFamily: fonts.regular,
    fontSize: 13,
    paddingVertical: 8,
    textAlignVertical: "top",
  },
  pinInput: { color: colors.onSurface, fontFamily: fonts.regular, fontSize: 15, paddingVertical: 12 },
  errorBox: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 4 },
  errorText: { flex: 1, color: colors.error, fontFamily: fonts.medium, fontSize: 13 },
}));
