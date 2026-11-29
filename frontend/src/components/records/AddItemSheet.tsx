import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { FrameModal } from "@/src/components/shared/FrameModal";
import { IconTile } from "@/src/components/shared/ui";
import { makeStyles } from "@/src/theme";
import { fonts } from "@/src/typography";
import { ALL_CATEGORIES, CATEGORY_META, Category, SUBTYPES } from "@/src/vault/schema";

/** "Add to which category?" sheet opened by the tab bar's + button. */
export function AddItemSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();

  const addToCategory = (category: Category) => {
    onClose();
    router.push({ pathname: "/form", params: { category, subtype: SUBTYPES[category][0]?.value ?? "" } });
  };

  return (
    <FrameModal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close" />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
        <View style={styles.handle} />
        <Text style={styles.title}>Add to which category?</Text>
        {ALL_CATEGORIES.map((cat) => (
          <Pressable key={cat} style={styles.option} onPress={() => addToCategory(cat)} testID={`add-picker-${cat}`} accessibilityRole="button">
            <IconTile icon={CATEGORY_META[cat].icon} tint={CATEGORY_META[cat].tint} size={38} />
            <Text style={styles.optionText}>{CATEGORY_META[cat].title}</Text>
          </Pressable>
        ))}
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
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    padding: 20,
    gap: 2,
  },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: colors.borderStrong, alignSelf: "center", marginBottom: 12 },
  title: { color: colors.onSurface, fontFamily: fonts.bold, fontSize: 18, marginBottom: 8 },
  option: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 8 },
  optionText: { color: colors.onSurface, fontFamily: fonts.medium, fontSize: 15 },
}));
