import { Ionicons } from "@react-native-vector-icons/ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PinPad, usePinPadFit } from "@/src/components/auth/PinPad";
import { useToast } from "@/src/components/shared/Toast";
import { fonts } from "@/src/typography";
import { goBack } from "@/src/navigation";
import { makeStyles, useTheme } from "@/src/theme";
import { useVault } from "@/src/vault/VaultContext";

type Step = "current" | "new" | "confirm";

const COPY: Record<Step, { title: string; subtitle: string }> = {
  current: { title: "Enter current PIN", subtitle: "Confirm it's you before changing your PIN." },
  new: { title: "Choose a new PIN", subtitle: "Your vault will be re-encrypted with this 6-digit PIN." },
  confirm: { title: "Confirm new PIN", subtitle: "Re-enter the new PIN to confirm." },
};

export default function ChangePin() {
  const styles = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const fit = usePinPadFit(insets.bottom + 24);
  const toast = useToast();
  const { checkPin, changePin } = useVault();

  const [step, setStep] = useState<Step>("current");
  const [currentPin, setCurrentPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [errorSignal, setErrorSignal] = useState(0);
  const [busy, setBusy] = useState(false);

  const fail = (message: string, back: Step) => {
    setErrorSignal((n) => n + 1);
    setError(message);
    setPin("");
    setStep(back);
  };

  const onComplete = async (entered: string) => {
    setError("");
    setPin("");
    if (step === "current") {
      if (!(await checkPin(entered))) return fail("Current PIN is incorrect.", "current");
      setCurrentPin(entered);
      setStep("new");
      return;
    }
    if (step === "new") {
      if (entered === currentPin) return fail("New PIN must be different from the current one.", "new");
      setNewPin(entered);
      setStep("confirm");
      return;
    }
    if (entered !== newPin) return fail("PINs did not match. Choose your new PIN again.", "new");
    setBusy(true);
    const res = await changePin(currentPin, newPin);
    setBusy(false);
    if (!res.ok) {
      setCurrentPin("");
      setNewPin("");
      return fail(res.message, "current");
    }
    toast.show(res.message, "success");
    goBack("/(tabs)/more");
  };

  return (
    <LinearGradient colors={[colors.brandSecondary, colors.brandPrimary, colors.surfaceInverse]} style={styles.bg} onLayout={fit.onRootLayout}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.scroll} bounces={false} showsVerticalScrollIndicator={false}>
        <View style={[styles.top, { paddingTop: insets.top + (fit.short ? 8 : 16) }]} onLayout={fit.onTopLayout}>
          <Pressable onPress={() => goBack("/(tabs)/more")} style={styles.back} hitSlop={8} accessibilityLabel="Back" testID="change-pin-back">
            <Ionicons name="arrow-back" size={24} color={colors.onBrandPrimary} />
          </Pressable>
          <View style={styles.logo}>
            <Ionicons name="key" size={30} color={colors.onBrandPrimary} />
          </View>
          <Text style={styles.title}>{COPY[step].title}</Text>
          <Text style={styles.subtitle}>{COPY[step].subtitle}</Text>
          {error ? <Text style={styles.error}>{error}</Text> : null}
        </View>
        <View style={[styles.bottom, { paddingBottom: insets.bottom + 24 }]}>
          {busy ? (
            <View style={styles.busy}>
              <ActivityIndicator color={colors.onBrandPrimary} />
              <Text style={styles.busyText}>Re-encrypting your vault…</Text>
            </View>
          ) : (
            <PinPad pin={pin} keySize={fit.keySize} onChange={setPin} onComplete={onComplete} errorSignal={errorSignal} />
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
  back: { alignSelf: "flex-start", marginLeft: -16, width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  logo: {
    width: 64,
    height: 64,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  title: { color: colors.onBrandPrimary, fontFamily: fonts.semibold, fontSize: 20 },
  subtitle: { alignSelf: "stretch", color: "rgba(255,255,255,0.8)", fontFamily: fonts.regular, fontSize: 14, textAlign: "center", lineHeight: 20 },
  error: { color: "#FFD4D4", fontFamily: fonts.medium, fontSize: 13, marginTop: 6, textAlign: "center" },
  bottom: { alignItems: "center" },
  busy: { alignItems: "center", gap: 12, height: 300, justifyContent: "center" },
  busyText: { color: colors.onBrandPrimary, fontFamily: fonts.medium, fontSize: 15 },
}));
