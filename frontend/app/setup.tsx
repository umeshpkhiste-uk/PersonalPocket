import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import * as WebBrowser from "expo-web-browser";
import { useState } from "react";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PinPad, usePinPadFit } from "@/src/components/auth/PinPad";
import { PRIVACY_URL, TERMS_URL } from "@/src/constants";
import { AppLogo } from "@/src/components/shared/ui";
import { fonts } from "@/src/typography";
import { makeStyles, useTheme } from "@/src/theme";
import { logger } from "@/src/utils/logger";
import { useVault } from "@/src/vault/VaultContext";

export default function Setup() {
  const styles = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const fit = usePinPadFit(insets.bottom + 24);
  const { setupPin } = useVault();

  const [step, setStep] = useState<"create" | "confirm">("create");
  const [firstPin, setFirstPin] = useState("");
  const [pin, setPin] = useState("");
  const [errorSignal, setErrorSignal] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onComplete = async (entered: string) => {
    if (step === "create") {
      setFirstPin(entered);
      setPin("");
      setStep("confirm");
      setError("");
      return;
    }
    if (entered !== firstPin) {
      setErrorSignal((n) => n + 1);
      setError("PINs did not match. Try again.");
      setPin("");
      setStep("create");
      setFirstPin("");
      return;
    }
    setBusy(true);
    try {
      await setupPin(entered);
    } catch (e) {
      logger.error("vault setup failed", e);
      setErrorSignal((n) => n + 1);
      setError("Couldn't create your vault on this device. Please try again.");
      setPin("");
      setStep("create");
      setFirstPin("");
    } finally {
      setBusy(false);
    }
  };

  return (
    <LinearGradient colors={[colors.brandSecondary, colors.brandPrimary, colors.surfaceInverse]} style={styles.bg} onLayout={fit.onRootLayout}>
      <StatusBar style="light" />
      {/* Scroll only as a last resort (e.g. phone in landscape); normally the pad shrinks to fit. */}
      <ScrollView contentContainerStyle={styles.scroll} bounces={false} showsVerticalScrollIndicator={false}>
        <View style={[styles.top, { paddingTop: insets.top + (fit.short ? 16 : 36) }]} onLayout={fit.onTopLayout}>
          <View style={styles.logoWrap}>
            <AppLogo size={fit.short ? 60 : 84} />
          </View>
          <Text style={styles.brand}>PersonalPocket</Text>
          <Text style={[styles.title, fit.short && { marginTop: 8 }]}>{step === "create" ? "Create your PIN" : "Confirm your PIN"}</Text>
          <Text style={styles.subtitle}>
            {step === "create"
              ? "Set a 6-digit PIN to secure your vault. This encrypts everything on this device."
              : "Re-enter your PIN to confirm."}
          </Text>
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Text style={styles.legal} testID="setup-legal">
            By creating a PIN you agree to the{" "}
            <Text style={styles.legalLink} onPress={() => WebBrowser.openBrowserAsync(TERMS_URL).catch(() => {})} accessibilityRole="link">
              Terms
            </Text>{" "}
            and{" "}
            <Text style={styles.legalLink} onPress={() => WebBrowser.openBrowserAsync(PRIVACY_URL).catch(() => {})} accessibilityRole="link">
              Privacy Policy
            </Text>
            .
          </Text>
        </View>

        <View style={[styles.bottom, { paddingBottom: insets.bottom + 24 }]}>
          {busy ? (
            <View style={styles.busy}>
              <ActivityIndicator color={colors.onBrandPrimary} />
              <Text style={styles.busyText}>Securing your vault…</Text>
            </View>
          ) : (
            <PinPad pin={pin} keySize={fit.keySize} onChange={setPin} onComplete={onComplete} errorSignal={errorSignal} disabled={busy} />
          )}
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const useStyles = makeStyles((colors) => ({
  bg: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: "space-between" },
  top: { alignItems: "center", paddingHorizontal: 32, gap: 8 },
  logoWrap: { marginBottom: 4 },
  brand: { color: colors.onBrandPrimary, fontFamily: fonts.bold, fontSize: 22 },
  title: { color: colors.onBrandPrimary, fontFamily: fonts.semibold, fontSize: 18, marginTop: 20 },
  subtitle: { alignSelf: "stretch",
    color: "rgba(255,255,255,0.8)",
    fontFamily: fonts.regular,
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
    marginTop: 4,
  },
  error: { color: "#FFD4D4", fontFamily: fonts.medium, fontSize: 13, marginTop: 10 },
  bottom: { alignItems: "center" },
  busy: { alignItems: "center", gap: 12, height: 300, justifyContent: "center" },
  legal: { color: "rgba(255,255,255,0.75)", fontFamily: fonts.regular, fontSize: 12, textAlign: "center", lineHeight: 18, marginTop: 6 },
  legalLink: { color: colors.onBrandPrimary, fontFamily: fonts.semibold, textDecorationLine: "underline" },
  busyText: { color: colors.onBrandPrimary, fontFamily: fonts.medium, fontSize: 15 },
}));
