import { useFonts } from "expo-font";
import { router, Stack, useRootNavigationState, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { QueryClientProvider } from "@tanstack/react-query";
import { useEffect } from "react";
import { LogBox, Platform, useWindowDimensions, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ErrorBoundary } from "@/src/components/shared/error-boundary";
import { PHONE_FRAME_ID } from "@/src/components/shared/FrameModal";
import { PrivacyCover } from "@/src/components/auth/PrivacyCover";
import { ToastProvider } from "@/src/components/shared/Toast";
import { queryClient } from "@/src/services/api";
import { useTheme } from "@/src/theme";
import { useVault, VaultProvider } from "@/src/vault/VaultContext";

LogBox.ignoreAllLogs(true);

// Routes the app between setup / unlock / tabs based on vault status.
function LockGate() {
  const { status } = useVault();
  const segments = useSegments();
  const navState = useRootNavigationState();

  useEffect(() => {
    if (!navState?.key) return;
    if (status === "loading") return;

    const root = segments[0];
    const inApp = ["(tabs)", "detail", "form", "category", "change-pin", "restore", "info"].includes(root);

    if (status === "needs_setup" && root !== "setup") {
      router.replace("/setup");
    } else if (status === "locked" && root !== "unlock") {
      router.replace("/unlock");
    } else if (status === "unlocked" && !inApp) {
      router.replace("/(tabs)");
    }
  }, [status, segments, navState?.key]);

  return null;
}

// Phone frame for wide web screens; real phones and narrow windows stay full-bleed.
const PHONE_W = 430;
const PHONE_H = 932;

function PhoneFrame({ children }: { children: React.ReactNode }) {
  const { colors } = useTheme();
  const { width, height } = useWindowDimensions();
  if (Platform.OS !== "web" || width < PHONE_W + 48) return <>{children}</>;
  return (
    <View style={{ flex: 1, backgroundColor: colors.pageBg, alignItems: "center", justifyContent: "center" }}>
      <View
        nativeID={PHONE_FRAME_ID}
        style={{
          width: PHONE_W,
          height: Math.min(PHONE_H, height - 48),
          borderRadius: 44,
          borderWidth: 10,
          borderColor: colors.surfaceInverse,
          overflow: "hidden",
          backgroundColor: colors.surfaceSolid,
          boxShadow: "0 30px 80px rgba(10, 66, 80, 0.25)",
          transform: "translateZ(0)", // contain position:fixed overlays (sheets, toasts) inside the frame
        }}
      >
        {children}
      </View>
    </View>
  );
}

// Dark icons on the light theme, light icons on the dark theme (lock screens set their own).
function ThemedStatusBar() {
  const { scheme } = useTheme();
  return <StatusBar style={scheme === "dark" ? "light" : "dark"} />;
}

function RootNavigator() {
  const { colors } = useTheme();
  const { markActive } = useVault();
  // Any touch counts as activity for the auto-lock timer (web also listens for keys/scroll in VaultContext).
  return (
    <View style={{ flex: 1, backgroundColor: colors.surfaceSolid }} onTouchStart={markActive}>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.surfaceSolid } }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="setup" />
        <Stack.Screen name="unlock" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="detail" />
        <Stack.Screen name="category" />
        <Stack.Screen name="form" options={{ presentation: "modal" }} />
        <Stack.Screen name="change-pin" />
        <Stack.Screen name="restore" />
        <Stack.Screen name="info" />
      </Stack>
      <LockGate />
      <PrivacyCover />
    </View>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    "PlusJakartaSans-Regular": require("../assets/fonts/pjs-400.ttf"),
    "PlusJakartaSans-Medium": require("../assets/fonts/pjs-500.ttf"),
    "PlusJakartaSans-SemiBold": require("../assets/fonts/pjs-600.ttf"),
    "PlusJakartaSans-Bold": require("../assets/fonts/pjs-700.ttf"),
  });

  if (!fontsLoaded) return null;

  return (
    <ErrorBoundary>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <QueryClientProvider client={queryClient}>
            <KeyboardProvider>
              <VaultProvider>
                <ToastProvider>
                  <ThemedStatusBar />
                  <PhoneFrame>
                    <RootNavigator />
                  </PhoneFrame>
                </ToastProvider>
              </VaultProvider>
            </KeyboardProvider>
          </QueryClientProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </ErrorBoundary>
  );
}
