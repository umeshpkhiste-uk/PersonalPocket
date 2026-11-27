import { LinearGradient } from "expo-linear-gradient";
import { Platform, StyleSheet, View } from "react-native";

import { useTheme } from "@/src/theme";

// Soft blue/lavender gradient with blurred colour blobs: the backdrop the glass cards frost over.
// Render as the first child of a screen's root view.
export function ScreenBackground() {
  const { colors } = useTheme();
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient
        colors={colors.bgGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={[styles.blob, { top: -80, right: -60, backgroundColor: colors.blobs[0] }]} />
      <View style={[styles.blob, { top: 260, left: -110, backgroundColor: colors.blobs[1] }]} />
      <View style={[styles.blob, { bottom: -90, right: -70, backgroundColor: colors.blobs[2] }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  blob: {
    position: "absolute",
    width: 260,
    height: 260,
    borderRadius: 130,
    opacity: Platform.OS === "web" ? 0.55 : 0.28,
    ...(Platform.OS === "web" ? ({ filter: "blur(60px)" } as any) : {}),
  },
});
