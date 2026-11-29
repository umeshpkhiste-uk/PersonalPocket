import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet } from "react-native";

import { useTheme } from "@/src/theme";

// Calm, near-flat backdrop so content stays the focus. Render as the first child of a screen's root view.
export function ScreenBackground() {
  const { colors } = useTheme();
  return (
    <LinearGradient
      colors={colors.bgGradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
    />
  );
}
