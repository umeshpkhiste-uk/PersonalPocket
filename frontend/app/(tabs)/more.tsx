import { Ionicons } from "@react-native-vector-icons/ionicons";
import Constants from "expo-constants";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Pressable, ScrollView, Switch, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ConfirmSheet } from "@/src/components/shared/ConfirmSheet";
import { OptionSheet, type Option } from "@/src/components/shared/OptionSheet";
import { ScreenBackground } from "@/src/components/shared/ScreenBackground";
import { AppLogo, IconTile } from "@/src/components/shared/ui";
import { useToast } from "@/src/components/shared/Toast";
import { fonts } from "@/src/typography";
import { glassStyle, makeStyles, useTheme } from "@/src/theme";
import type { ThemePreference } from "@/src/types";
import { AUTO_LOCK_MAX, AUTO_LOCK_MIN, AUTO_LOCK_PRESETS, formatMinutes, parseAutoLockMinutes } from "@/src/utils/validators";
import { useVault } from "@/src/vault/VaultContext";

export default function Settings() {
  const styles = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { settings, biometricAvailable, biometricStatus, refreshBiometrics, setBiometricUnlock, updateSettings, lock, exportVault, wipeAll } = useVault();

  // Re-check each time Settings opens, in case a fingerprint was added meanwhile.
  useFocusEffect(
    useCallback(() => {
      refreshBiometrics();
    }, [refreshBiometrics]),
  );

  const BIO_SUBTITLE: Record<string, string> = {
    checking: "Checking this device…",
    available: "Use your fingerprint or face to unlock",
    "not-enrolled": "Add a fingerprint in your phone's Settings first",
    "no-hardware": "No fingerprint or face sensor on this device",
    unsupported: "Available in the phone app",
  };

  const onBiometricToggle = async (on: boolean) => {
    const res = await setBiometricUnlock(on);
    toast.show(res.message, res.ok ? "success" : "error");
  };

  const [wipeConfirm, setWipeConfirm] = useState(false);
  const [logoutConfirm, setLogoutConfirm] = useState(false);
  const [timeoutOpen, setTimeoutOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const [customMinutes, setCustomMinutes] = useState("");
  const [customError, setCustomError] = useState("");

  const minutes = settings.autoLockMinutes;
  const isPreset = (AUTO_LOCK_PRESETS as readonly number[]).includes(minutes);
  const timeoutOptions: Option<number>[] = AUTO_LOCK_PRESETS.map((m) => ({ value: m, label: formatMinutes(m) }));
  if (!isPreset) timeoutOptions.push({ value: minutes, label: `${formatMinutes(minutes)} (custom)` });

  const setTimeoutMinutes = async (m: number) => {
    await updateSettings({ autoLockMinutes: m });
    setTimeoutOpen(false);
    setCustomMinutes("");
    setCustomError("");
    toast.show(`Auto-lock set to ${formatMinutes(m)}`, "success");
  };

  const applyCustom = () => {
    const m = parseAutoLockMinutes(customMinutes);
    if (m === null) return setCustomError(`Enter whole minutes from ${AUTO_LOCK_MIN} to ${AUTO_LOCK_MAX}.`);
    setTimeoutMinutes(m);
  };

  const THEMES: Option<ThemePreference>[] = [
    { value: "system", label: "System default", description: "Follow your device's light or dark mode", icon: "phone-portrait-outline" },
    { value: "light", label: "Light", description: "Bright glass on soft blue", icon: "sunny-outline" },
    { value: "dark", label: "Dark", description: "Easy on the eyes at night", icon: "moon-outline" },
  ];
  const themeLabel = THEMES.find((t) => t.value === settings.theme)?.label ?? "System default";

  const onLogout = () => {
    setLogoutConfirm(false);
    lock();
  };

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
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <AppLogo size={88} />
          <Text style={styles.heroName}>PersonalPocket</Text>
          <Text style={styles.heroVersion}>Version {Constants.expoConfig?.version ?? "1.0.0"}</Text>
        </View>

        {/* Security */}
        <Text style={styles.sectionLabel}>Security</Text>
        <View style={styles.group}>
          <Row icon="lock-closed-outline" tint="#F59E0B" label="App Lock" subtitle="PIN required every time you open the app">
            <View style={styles.onPill}>
              <Text style={styles.onPillText}>Always on</Text>
            </View>
          </Row>
          <Divider />
          <Row icon="finger-print" tint="#16A34A" label="Fingerprint Unlock" subtitle={BIO_SUBTITLE[biometricStatus]}>
            <Switch
              testID="toggle-biometric"
              value={settings.biometricEnabled && biometricAvailable}
              onValueChange={onBiometricToggle}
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
          <NavRow
            icon="timer-outline"
            tint="#0891B2"
            label="Session Timeout"
            subtitle={`Auto-lock after ${formatMinutes(minutes)} of inactivity`}
            value={`${minutes} min`}
            onPress={() => setTimeoutOpen(true)}
            testID="row-session-timeout"
          />
          <Divider />
          <NavRow icon="key-outline" tint="#16A34A" label="Change Master PIN" subtitle="Re-encrypts your vault with a new PIN" onPress={() => router.push("/change-pin")} testID="row-change-pin" />
        </View>

        {/* Appearance */}
        <Text style={styles.sectionLabel}>Appearance</Text>
        <View style={styles.group}>
          <NavRow
            icon="color-palette-outline"
            tint="#7C3AED"
            label="Theme"
            subtitle={THEMES.find((t) => t.value === settings.theme)?.description}
            value={themeLabel === "System default" ? "System" : themeLabel}
            onPress={() => setThemeOpen(true)}
            testID="row-theme"
          />
        </View>

        {/* Data */}
        <Text style={styles.sectionLabel}>Data & Backup</Text>
        <View style={styles.group}>
          <NavRow icon="cloud-upload-outline" tint="#2563EB" label="Backup Vault" subtitle="Export an encrypted backup file" onPress={onExport} testID="row-export" />
          <Divider />
          <NavRow icon="cloud-download-outline" tint="#0891B2" label="Restore Backup" subtitle="Import from a backup file" onPress={() => router.push("/restore")} testID="row-restore" />
          <Divider />
          <NavRow icon="trash-outline" tint="#DC2626" label="Delete All Data" subtitle="Permanently erase everything" onPress={() => setWipeConfirm(true)} testID="row-wipe" danger />
        </View>

        {/* About */}
        <Text style={styles.sectionLabel}>About</Text>
        <View style={styles.group}>
          <NavRow icon="information-circle-outline" tint="#2563EB" label="About App" onPress={() => router.push({ pathname: "/info", params: { page: "about" } })} testID="row-about" />
          <Divider />
          <NavRow icon="shield-checkmark-outline" tint="#7C3AED" label="Privacy Policy" onPress={() => router.push({ pathname: "/info", params: { page: "privacy" } })} testID="row-privacy" />
          <Divider />
          <NavRow icon="document-text-outline" tint="#0891B2" label="Terms & Conditions" onPress={() => router.push({ pathname: "/info", params: { page: "terms" } })} testID="row-terms" />
          <Divider />
          <NavRow icon="help-circle-outline" tint="#4F46E5" label="Help & Support" onPress={() => router.push({ pathname: "/info", params: { page: "help" } })} testID="row-help" />
        </View>

        {/* Account */}
        <Text style={styles.sectionLabel}>Account</Text>
        <View style={styles.group}>
          <NavRow
            icon="log-out-outline"
            tint="#DC2626"
            label="Log Out"
            subtitle="Lock the vault and return to the PIN screen"
            onPress={() => setLogoutConfirm(true)}
            testID="row-logout"
            danger
          />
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
        visible={logoutConfirm}
        destructive
        icon="log-out-outline"
        title="Log out of PersonalPocket?"
        message={`You'll need your PIN${settings.biometricEnabled && biometricAvailable ? " or biometrics" : ""} to open your vault again. Your data stays encrypted on this device.`}
        confirmLabel="Log Out"
        onConfirm={onLogout}
        onCancel={() => setLogoutConfirm(false)}
      />

      <OptionSheet
        visible={timeoutOpen}
        title="Session Timeout"
        subtitle="Lock the vault automatically after this much time without a tap, scroll or key press."
        options={timeoutOptions}
        selected={minutes}
        onSelect={setTimeoutMinutes}
        onClose={() => {
          setTimeoutOpen(false);
          setCustomError("");
        }}
        testID="timeout-sheet"
      >
        <Text style={styles.customLabel}>Custom (minutes)</Text>
        <View style={styles.customRow}>
          <TextInput
            style={[styles.customInput, customError ? { borderColor: colors.error } : null]}
            value={customMinutes}
            onChangeText={(v) => {
              setCustomMinutes(v.replace(/\D/g, "").slice(0, 4));
              setCustomError("");
            }}
            onSubmitEditing={applyCustom}
            placeholder={`${AUTO_LOCK_MIN}–${AUTO_LOCK_MAX}`}
            placeholderTextColor={colors.muted}
            keyboardType="number-pad"
            maxLength={4}
            accessibilityLabel="Custom timeout in minutes"
            testID="timeout-custom-input"
          />
          <Pressable onPress={applyCustom} style={({ pressed }) => [styles.customBtn, pressed && { opacity: 0.8 }]} testID="timeout-custom-apply">
            <Text style={styles.customBtnText}>Set</Text>
          </Pressable>
        </View>
        {customError ? <Text style={styles.customError}>{customError}</Text> : null}
      </OptionSheet>

      <OptionSheet
        visible={themeOpen}
        title="Theme"
        options={THEMES}
        selected={settings.theme}
        onSelect={async (t) => {
          await updateSettings({ theme: t });
          setThemeOpen(false);
        }}
        onClose={() => setThemeOpen(false)}
        testID="theme-sheet"
      />

      <ConfirmSheet
        visible={wipeConfirm}
        destructive
        icon="warning-outline"
        title="Delete all data?"
        message="This permanently erases every record and resets your PIN. This cannot be undone — export a backup first if you might need your data."
        confirmLabel="Erase Everything"
        onConfirm={onWipe}
        onCancel={() => setWipeConfirm(false)}
      />
    </View>
  );
}

function NavRow({
  icon,
  tint,
  label,
  subtitle,
  onPress,
  testID,
  danger,
  value,
}: {
  icon: string;
  tint: string;
  label: string;
  subtitle?: string;
  onPress: () => void;
  testID?: string;
  danger?: boolean;
  /** Current value shown before the chevron. */
  value?: string;
}) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <Pressable style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]} onPress={onPress} testID={testID} accessibilityRole="button" accessibilityLabel={value ? `${label}, ${value}` : label}>
      <RowInner icon={icon} tint={tint} label={label} subtitle={subtitle} danger={danger} />
      {value ? <Text style={styles.rowValue}>{value}</Text> : null}
      <Ionicons name="chevron-forward" size={18} color={danger ? colors.error : colors.muted} />
    </Pressable>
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
  onPill: { backgroundColor: colors.successPill, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  onPillText: { color: colors.onSuccessPill, fontFamily: fonts.semibold, fontSize: 12 },
  heroName: { color: colors.onSurface, fontFamily: fonts.bold, fontSize: 20, marginTop: 8 },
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
  group: { ...glassStyle(colors), borderRadius: 22, overflow: "hidden" },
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
  rowValue: { color: colors.brandPrimary, fontFamily: fonts.semibold, fontSize: 13 },
  customLabel: { color: colors.onSurface, fontFamily: fonts.semibold, fontSize: 14, marginTop: 16 },
  customRow: { flexDirection: "row", gap: 10, marginTop: 8 },
  customInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    color: colors.onSurface,
    fontFamily: fonts.regular,
    fontSize: 15,
  },
  customBtn: { backgroundColor: colors.brandSecondary, borderRadius: 12, paddingHorizontal: 22, justifyContent: "center" },
  customBtnText: { color: colors.onBrandPrimary, fontFamily: fonts.semibold, fontSize: 15 },
  customError: { color: colors.error, fontFamily: fonts.medium, fontSize: 12.5, marginTop: 6 },
  divider: { height: 1, backgroundColor: colors.divider, marginLeft: 64 },
  aboutCard: {
    ...glassStyle(colors),
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.successSoft,
    borderRadius: 20,
    padding: 16,
    marginTop: 20,
  },
  aboutText: { flex: 1, color: colors.onSuccessSoft, fontFamily: fonts.regular, fontSize: 13, lineHeight: 19 },
}));

function Divider() {
  const styles = useStyles();
  return <View style={styles.divider} />;
}
