import { Ionicons } from "@react-native-vector-icons/ionicons";
import { router } from "expo-router";
import { useMemo } from "react";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EmptyState } from "@/src/components/shared/EmptyState";
import { ScreenBackground } from "@/src/components/shared/ScreenBackground";
import { GlassRow } from "@/src/components/shared/ui";
import { fonts } from "@/src/typography";
import { makeStyles } from "@/src/theme";
import { usesNativeTabs } from "@/src/navigation";
import { ALL_CATEGORIES, CATEGORY_META, getSummary } from "@/src/vault/schema";
import { useVault } from "@/src/vault/VaultContext";

export default function Favorites() {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const { data } = useVault();

  const items = useMemo(
    () =>
      ALL_CATEGORIES.flatMap((category) =>
        (data?.[category] ?? []).filter((r) => r.favorite).map((record) => ({ category, record })),
      ),
    [data],
  );

  return (
    <View style={styles.screen}>
      <ScreenBackground />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 12, paddingBottom: (usesNativeTabs ? insets.bottom : 0) + 32 }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Favorites</Text>
        {items.length === 0 ? (
          <EmptyState
            icon="star-outline"
            title="No favorites yet"
            message="Open any item and tap “Add to Favorites” to keep it one tap away."
          />
        ) : (
          items.map(({ category, record }) => {
            const meta = CATEGORY_META[category];
            const s = getSummary(category, record);
            return (
              <GlassRow
                key={record.id}
                icon={meta.icon}
                tint={meta.tint}
                title={s.title}
                subtitle={s.subtitle || meta.title}
                right={<Ionicons name="star" size={18} color="#F59E0B" />}
                onPress={() => router.push({ pathname: "/detail", params: { category, id: record.id } })}
                testID={`favorite-${record.id}`}
              />
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  screen: { flex: 1, backgroundColor: colors.surface },
  content: { paddingHorizontal: 18, gap: 10 },
  title: { color: colors.onSurface, fontFamily: fonts.bold, fontSize: 22, textAlign: "center", marginBottom: 8, lineHeight: 40 },
}));
