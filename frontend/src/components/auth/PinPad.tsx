import { Ionicons } from "@react-native-vector-icons/ionicons";
import { useEffect, useState } from "react";
import { LayoutChangeEvent, Platform, Pressable, Text, View } from "react-native";
import * as Haptics from "expo-haptics";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";

import { fonts } from "@/src/typography";
import { makeStyles, useTheme } from "@/src/theme";

import { PIN_LENGTH } from "@/src/utils/validators";

interface PinPadProps {
  pin: string;
  onChange: (pin: string) => void;
  onComplete: (pin: string) => void;
  errorSignal?: number;
  showBiometric?: boolean;
  onBiometric?: () => void;
  disabled?: boolean;
  keySize?: number;
}

const MAX_KEY = 76;
const MIN_KEY = 52; // still above the 44px minimum touch target
const colGap = (k: number) => Math.round(k * 0.35);
const rowGap = (k: number) => Math.round(k * 0.18);
const dotsGap = (k: number) => (k < 70 ? 18 : 28);

// Sizes the PIN pad to the space its screen really has (phone, or the desktop phone frame),
// instead of guessing from the window. Wire onRootLayout/onTopLayout to the screen's root and header.
export function usePinPadFit(bottomPadding: number) {
  const [root, setRoot] = useState({ w: 0, h: 0 });
  const [topH, setTopH] = useState(0);
  let keySize = MAX_KEY;
  if (root.h && topH) {
    const avail = root.h - topH - bottomPadding - 16; // 16 = minimum breathing room above the dots
    const byHeight = (avail - 14 - 18) / (4 + 3 * 0.18);
    const byWidth = (root.w - 40) / (3 + 2 * 0.35);
    keySize = Math.max(MIN_KEY, Math.min(MAX_KEY, Math.floor(Math.min(byHeight, byWidth))));
  }
  return {
    keySize,
    short: root.h > 0 && root.h < 700,
    onRootLayout: (e: LayoutChangeEvent) => setRoot({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height }),
    onTopLayout: (e: LayoutChangeEvent) => setTopH(e.nativeEvent.layout.height),
  };
}

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "bio", "0", "del"];

export function PinPad({
  pin,
  onChange,
  onComplete,
  errorSignal = 0,
  showBiometric,
  onBiometric,
  disabled,
  keySize = MAX_KEY,
}: PinPadProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const shake = useSharedValue(0);
  const k = keySize;
  const keyDims = { width: k, height: k, borderRadius: k / 2 };

  useEffect(() => {
    if (errorSignal > 0) {
      shake.value = withSequence(
        withTiming(-10, { duration: 50 }),
        withTiming(10, { duration: 50 }),
        withTiming(-8, { duration: 50 }),
        withTiming(8, { duration: 50 }),
        withTiming(0, { duration: 50 }),
      );
    }
  }, [errorSignal, shake]);

  const dotsStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value }] }));

  const press = (key: string) => {
    if (disabled) return;
    if (Platform.OS !== "web") Haptics.selectionAsync().catch(() => {});
    if (key === "del") {
      onChange(pin.slice(0, -1));
      return;
    }
    if (key === "bio") {
      onBiometric?.();
      return;
    }
    if (pin.length >= PIN_LENGTH) return;
    const next = pin + key;
    onChange(next);
    if (next.length === PIN_LENGTH) onComplete(next);
  };

  return (
    <View style={[styles.container, { gap: dotsGap(k) }]}>
      <Animated.View style={[styles.dotsRow, dotsStyle]} testID="pin-dots">
        {Array.from({ length: PIN_LENGTH }).map((_, i) => (
          <View key={i} style={[styles.dot, i < pin.length && styles.dotFilled]} />
        ))}
      </Animated.View>

      <View style={[styles.pad, { width: 3 * k + 2 * colGap(k), rowGap: rowGap(k) }]}>
        {KEYS.map((key) => {
          if (key === "bio" && !showBiometric) {
            return <View key={key} style={[styles.key, keyDims]} />;
          }
          return (
            <Pressable
              key={key}
              testID={`pin-key-${key}`}
              onPress={() => press(key)}
              disabled={disabled}
              style={({ pressed }) => [styles.key, keyDims, pressed && key !== "bio" && key !== "del" && styles.keyPressed]}
              accessibilityRole="button"
              accessibilityLabel={key === "del" ? "Delete" : key === "bio" ? "Biometric unlock" : `Digit ${key}`}
            >
              {key === "del" ? (
                <Ionicons name="backspace-outline" size={26} color={colors.onBrandPrimary} />
              ) : key === "bio" ? (
                <Ionicons name="finger-print" size={28} color={colors.brandSecondary} />
              ) : (
                <Text style={[styles.keyText, { fontSize: Math.round(k * 0.37) }]}>{key}</Text>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}


const useStyles = makeStyles((colors) => ({
  container: { alignItems: "center", gap: 28 },
  dotsRow: { flexDirection: "row", gap: 16 },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: colors.onBrandPrimary,
    opacity: 0.6,
  },
  dotFilled: { backgroundColor: colors.onBrandPrimary, opacity: 1 },
  pad: { width: 280, flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 14 },
  key: {
    width: 76,
    height: 76,
    borderRadius: 38,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.14)",
  },
  keyPressed: { backgroundColor: "rgba(255,255,255,0.3)" },
  keyText: { color: colors.onBrandPrimary, fontFamily: fonts.semibold, fontSize: 28 },
}));
