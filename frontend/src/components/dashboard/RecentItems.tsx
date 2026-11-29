import { Ionicons } from "@react-native-vector-icons/ionicons";
import { router } from "expo-router";
import { View } from "react-native";

import { GlassRow } from "@/src/components/shared/ui";
import { formatRelativeTime } from "@/src/utils/format";
import type { VaultItem } from "@/src/utils/helpers";
import { categoryMeta, getSummary } from "@/src/vault/schema";
import { useVault } from "@/src/vault/VaultContext";

/** Glass rows for vault items; tapping one opens its detail screen. */
export function RecentItems({ items }: { items: VaultItem[] }) {
  const { data } = useVault();
  return (
    <View style={{ gap: 10 }}>
      {items.map(({ category, record }) => {
        const meta = categoryMeta(data, category);
        const s = getSummary(category, record);
        return (
          <GlassRow
            key={record.id}
            icon={meta.icon}
            tint={meta.tint}
            title={s.title}
            subtitle={`${s.subtitle || meta.title} · ${formatRelativeTime(record.updatedAt)}`}
            right={record.favorite ? <Ionicons name="star" size={18} color="#F59E0B" /> : undefined}
            onPress={() => router.push({ pathname: "/detail", params: { category, id: record.id } })}
            testID={`recent-item-${record.id}`}
          />
        );
      })}
    </View>
  );
}
