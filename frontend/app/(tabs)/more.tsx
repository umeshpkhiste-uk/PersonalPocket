import { Ionicons } from "@react-native-vector-icons/ionicons";
import Constants from "expo-constants";
import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import { Platform, Pressable, ScrollView, Switch, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ConfirmSheet } from "@/src/components/ConfirmSheet";
import { ScreenBackground } from "@/src/components/ScreenBackground";
import { IconTile } from "@/src/components/ui";
import { useToast } from "@/src/components/Toast";
import { fonts } from "@/src/typography";
import { brandGradient, glass, makeStyles, useTheme } from "@/src/theme";
import { useVault } from "@/src/vault/VaultContext";

export default function Settings() {
  const styles = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { settings, biometricAvailable, updateSettings, lock, exportVault, wipeAll } = useVault();

  const [wipeConfirm, setWipeConfirm] = useState(false);

  const onExport = async () => {
    const res = await exportVault();
    toast.show(res.message, res.ok ? "success" : "error");
  };

  const onWipe = async () => {
    setWipeConfirm(false);
    await wipeAll();
  };

  return (
    <View style={styles.screen}>
      <ScreenBackground />
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <Text style={styles.title}>Settings</Text>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + (Platform.OS === "web" ? 80 : 24) }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <LinearGradient colors={brandGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.heroLogo}>
            <Ionicons name="shield-checkmark" size={40} color="#FFFFFF" />
          </LinearGradient>
          <Text style={styles.heroName}>PersonalPocket</Text>
          <Text style={styles.heroVersion}>Version {Constants.expoConfig?.version ?? "1.0.0"}</Text>
        </View>

        {/* Security */}
        <Text style={styles.sectionLabel}>Security</Text>
        <View style={styles.group}>
          <Row icon="finger-print" tint="#16A34A" label="Biometric Unlock" subtitle={biometricAvailable ? "Face ID / Fingerprint" : "Not available on this device"}>
            <Switch
              testID="toggle-biometric"
              value={settings.biometricEnabled && biometricAvailable}
              disabled={!biometricAvailable}
              onValueChange={(v) => updateSettings({ biometricEnabled: v })}
              trackColor={{ true: colors.brandSecondary, false: colors.borderStrong }}
              thumbColor="#FFFFFF"
              {...({ activeThumbColor: "#FFFFFF" } as any)}
            />
          </Row>
          <Divider />
          <Row icon="eye-off-outline" tint="#7C3AED" label="Hide in Screenshots" subtitle="Blocks screen capture & previews">
            <Switch
              testID="toggle-screenshot"
              value={settings.screenshotProtection}
              onValueChange={(v) => updateSettings({ screenshotProtection: v })}
              trackColor={{ true: colors.brandSecondary, false: colors.borderStrong }}
              thumbColor="#FFFFFF"
              {...({ activeThumbColor: "#FFFFFF" } as any)}
            />
          </Row>
          <Divider />
          <Pressable style={styles.row} onPress={lock} testID="row-lock-now">
            <RowInner icon="lock-closed-outline" tint="#2563EB" label="Lock Now" subtitle="Lock the vault immediately" />
            <Ionicons name="chevron-forward" size={18} color={colors.muted} />
          </Pressable>
        </View>

        {/* Data */}
        <Text style={styles.sectionLabel}>Data & Backup</Text>
        <View style={styles.group}>
          <Pressable style={styles.row} onPress={onExport} testID="row-export">
            <RowInner icon="download-outline" tint="#0891B2" label="Export Encrypted Backup" subtitle="Saved as an AES-encrypted file" />
            <Ionicons name="chevron-forward" size={18} color={colors.muted} />
          </Pressable>
          <Divider />
          <Pressable style={styles.row} onPress={() => setWipeConfirm(true)} testID="row-wipe">
            <RowInner icon="trash-outline" tint="#DC2626" label="Delete All Data" subtitle="Permanently erase everything" danger />
            <Ionicons name="chevron-forward" size={18} color={colors.error} />
          </Pressable>
        </View>

        <View style={styles.aboutCard}>
          <Ionicons name="shield-checkmark" size={26} color={colors.success} />
          <Text style={styles.aboutText}>
            Everything you store is encrypted on this device with your PIN. PersonalPocket never sends your records to
            any bank, broker, analytics service, or third party.
          </Text>
        </View>
      </ScrollView>

      <ConfirmSheet
        visible={wipeConfirm}
        destructive
        icon="warning-outline"
        title="Delete all data?"
        message="This permanently erases every record and resets your PIN. There is no backup and this cannot be undone."
        confirmLabel="Erase Everything"
        onConfirm={onWipe}
        onCancel={() => setWipeConfirm(false)}
      />
    </View>
  );
}

function Row({
  icon,
  tint,
  label,
  subtitle,
  children,
}: {
  icon: string;
  tint: string;
  label: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const styles = useStyles();
  return (
    <View style={styles.row}>
      <RowInner icon={icon} tint={tint} label={label} subtitle={subtitle} />
      {children}
    </View>
  );
}

function RowInner({
  icon,
  tint,
  label,
  subtitle,
  danger,
}: {
  icon: string;
  tint: string;
  label: string;
  subtitle?: string;
  danger?: boolean;
}) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <View style={styles.rowInner}>
      <IconTile icon={icon} tint={tint} size={40} />
      <View style={{ flex: 1 }}>
        <Text style={[styles.rowLabel, danger && styles.rowLabelDanger]}>{label}</Text>
        {subtitle ? <Text style={styles.rowSubtitle}>{subtitle}</Text> : null}
      </View>
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  screen: { flex: 1, backgroundColor: colors.surface },
  header: { paddingHorizontal: 16, paddingBottom: 4, alignItems: "center" },
  title: { color: colors.onSurface, fontFamily: fonts.bold, fontSize: 22 },
  hero: { alignItems: "center", gap: 4, paddingVertical: 8 },
  heroLogo: {
    width: 80,
    height: 80,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
    boxShadow: "0 12px 28px rgba(37,99,235,0.35)",
  } as any,
  heroName: { color: colors.onSurface, fontFamily: fonts.bold, fontSize: 20 },
  heroVersion: { color: colors.muted, fontFamily: fonts.medium, fontSize: 13 },
  content: { paddingHorizontal: 16, paddingTop: 8, gap: 10 },
  sectionLabel: {
    color: colors.muted,
    fontFamily: fonts.semibold,
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginTop: 14,
    marginLeft: 4,
  },
  group: { ...glass, borderRadius: 22, overflow: "hidden" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 12,
  },
  rowInner: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  rowLabel: { color: colors.onSurface, fontFamily: fonts.semibold, fontSize: 15 },
  rowLabelDanger: { color: colors.error },
  rowSubtitle: { color: colors.muted, fontFamily: fonts.regular, fontSize: 12, marginTop: 1 },
  divider: { height: 1, backgroundColor: colors.divider, marginLeft: 64 },
  aboutCard: {
    ...glass,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "rgba(220,252,231,0.6)",
    borderRadius: 20,
    padding: 16,
    marginTop: 20,
  },
  aboutText: { flex: 1, color: "#166534", fontFamily: fonts.regular, fontSize: 13, lineHeight: 19 },
}));

function Divider() {
  const styles = useStyles();
  return <View style={styles.divider} />;
}
