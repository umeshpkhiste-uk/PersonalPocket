import { Ionicons } from "@react-native-vector-icons/ionicons";
import type { ReactNode } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { FrameModal } from "@/src/components/shared/FrameModal";
import { makeStyles, useTheme } from "@/src/theme";
import { fonts } from "@/src/typography";

export interface Option<T> {
  value: T;
  label: string;
  description?: string;
  icon?: string;
}

interface OptionSheetProps<T> {
  visible: boolean;
  title: string;
  subtitle?: string;
  options: Option<T>[];
  selected: T;
  onSelect: (value: T) => void;
  onClose: () => void;
  /** Extra content under the options (e.g. a custom value input). */
  children?: ReactNode;
  testID?: string;
}

/** Bottom sheet with a single-choice list; the current choice shows a check mark. */
export function OptionSheet<T extends string | number>({ visible, title, subtitle, options, selected, onSelect, onClose, children, testID }: OptionSheetProps<T>) {
  const styles = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <FrameModal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close" />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]} testID={testID}>
        <View style={styles.handle} />
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        <ScrollView style={{ maxHeight: 420 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {options.map((o) => {
            const active = o.value === selected;
            return (
              <Pressable
                key={String(o.value)}
                onPress={() => onSelect(o.value)}
                style={({ pressed }) => [styles.option, active && styles.optionActive, pressed && { opacity: 0.75 }]}
                accessibilityRole="radio"
                accessibilityState={{ selected: active }}
                testID={`${testID ?? "option"}-${o.value}`}
              >
                {o.icon ? <Ionicons name={o.icon as any} size={20} color={active ? colors.brandPrimary : colors.muted} /> : null}
                <View style={{ flex: 1 }}>
                  <Text style={[styles.optionLabel, active && { color: colors.brandPrimary }]}>{o.label}</Text>
                  {o.description ? <Text style={styles.optionDesc}>{o.description}</Text> : null}
                </View>
                <Ionicons name={active ? "checkmark-circle" : "ellipse-outline"} size={22} color={active ? colors.brandPrimary : colors.borderStrong} />
              </Pressable>
            );
          })}
          {children}
        </ScrollView>
      </View>
    </FrameModal>
  );
}

const useStyles = makeStyles((colors) => ({
  backdrop: { flex: 1, backgroundColor: colors.backdrop },
  sheet: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.sheet,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: colors.borderStrong, alignSelf: "center", marginBottom: 14 },
  title: { color: colors.onSurface, fontFamily: fonts.bold, fontSize: 19 },
  subtitle: { color: colors.muted, fontFamily: fonts.regular, fontSize: 13, marginTop: 4, lineHeight: 18 },
  option: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 13, paddingHorizontal: 12, borderRadius: 14, marginTop: 6 },
  optionActive: { backgroundColor: colors.brandTertiary },
  optionLabel: { color: colors.onSurface, fontFamily: fonts.semibold, fontSize: 15 },
  optionDesc: { color: colors.muted, fontFamily: fonts.regular, fontSize: 12, marginTop: 1 },
}));
