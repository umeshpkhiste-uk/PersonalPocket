import { LinearGradient } from "expo-linear-gradient";
import { Platform, StyleSheet, View } from "react-native";

// Soft blue/lavender gradient with blurred colour blobs: the backdrop the glass cards frost over.
// Render as the first child of a screen's root view.
export function ScreenBackground() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient
        colors={["#E8F0FF", "#F1EEFF", "#E9F3FF"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={[styles.blob, { top: -80, right: -60, backgroundColor: "#93C5FD" }]} />
      <View style={[styles.blob, { top: 260, left: -110, backgroundColor: "#C4B5FD" }]} />
      <View style={[styles.blob, { bottom: -90, right: -70, backgroundColor: "#A5F3FC" }]} />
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
