// Small shared building blocks for the glass design: tinted icon tiles, buttons and list rows.
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { LinearGradient } from "expo-linear-gradient";
import { Image, Pressable, StyleProp, Text, View, ViewStyle } from "react-native";

import { fonts } from "@/src/typography";
import { brandGradient, glassStyle, useTheme } from "@/src/theme";

// The PersonalPocket app icon. The PNG has square black corners, so it's clipped to its own rounded shape.
export function AppLogo({ size = 72 }: { size?: number }) {
  return (
    <Image
      source={require("../../../assets/images/logo.png")}
      style={{ width: size, height: size, borderRadius: size * 0.22, boxShadow: "0 10px 24px rgba(37,99,235,0.25)" } as any}
      accessibilityLabel="PersonalPocket logo"
    />
  );
}

// Rounded square with the icon in `tint` over a 12%-opacity wash of the same colour.
export function IconTile({ icon, tint, size = 44 }: { icon: string; tint: string; size?: number }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.32,
        backgroundColor: `${tint}1F`,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Ionicons name={icon as any} size={Math.round(size * 0.5)} color={tint} />
    </View>
  );
}

interface ButtonProps {
  label: string;
  icon?: string;
  onPress: () => void;
  testID?: string;
  style?: StyleProp<ViewStyle>;
}

const btnBase: ViewStyle = {
  height: 52,
  borderRadius: 16,
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "center",
  gap: 8,
  paddingHorizontal: 18,
};

export function GradientButton({ label, icon, onPress, testID, style }: ButtonProps) {
  return (
    <Pressable onPress={onPress} testID={testID} style={({ pressed }) => [{ opacity: pressed ? 0.85 : 1 }, style]}>
      <LinearGradient
        colors={brandGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[btnBase, { boxShadow: "0 8px 20px rgba(37,99,235,0.28)" } as any]}
      >
        {icon ? <Ionicons name={icon as any} size={19} color="#FFFFFF" /> : null}
        <Text style={{ color: "#FFFFFF", fontFamily: fonts.semibold, fontSize: 16 }}>{label}</Text>
      </LinearGradient>
    </Pressable>
  );
}

// Light blue-tinted glass button (secondary action).
export function SoftButton({ label, icon, onPress, testID, style, tint }: ButtonProps & { tint?: string }) {
  const { colors } = useTheme();
  const c = tint ?? colors.brandPrimary;
  return (
    <Pressable
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => [btnBase, glassStyle(colors), { backgroundColor: colors.softButton, opacity: pressed ? 0.8 : 1 }, style]}
    >
      {icon ? <Ionicons name={icon as any} size={19} color={c} /> : null}
      <Text style={{ color: colors.onSurface, fontFamily: fonts.semibold, fontSize: 16 }}>{label}</Text>
    </Pressable>
  );
}

export function OutlineButton({ label, icon, onPress, testID, style }: ButtonProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => [
        btnBase,
        { borderWidth: 1.5, borderColor: colors.brandPrimary, backgroundColor: colors.outlineButton, opacity: pressed ? 0.8 : 1 },
        style,
      ]}
    >
      {icon ? <Ionicons name={icon as any} size={19} color={colors.brandPrimary} /> : null}
      <Text style={{ color: colors.brandPrimary, fontFamily: fonts.semibold, fontSize: 16 }}>{label}</Text>
    </Pressable>
  );
}

// Glass list row: tinted icon tile, title + subtitle, optional right accessory (defaults to a chevron).
export function GlassRow({
  icon,
  tint,
  title,
  subtitle,
  right,
  onPress,
  testID,
}: {
  icon: string;
  tint: string;
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  onPress?: () => void;
  testID?: string;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => [
        glassStyle(colors),
        { flexDirection: "row", alignItems: "center", gap: 12, padding: 12, borderRadius: 18, opacity: pressed ? 0.8 : 1 },
      ]}
    >
      <IconTile icon={icon} tint={tint} size={44} />
      <View style={{ flex: 1 }}>
        <Text style={{ color: colors.onSurface, fontFamily: fonts.semibold, fontSize: 15 }} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={{ color: colors.muted, fontFamily: fonts.regular, fontSize: 12.5, marginTop: 2 }} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right ?? <Ionicons name="chevron-forward" size={18} color={colors.muted} />}
    </Pressable>
  );
}
