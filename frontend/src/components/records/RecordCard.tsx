import { Ionicons } from "@react-native-vector-icons/ionicons";
import { Pressable, Text, View } from "react-native";

import { fonts } from "@/src/typography";
import { glassStyle, makeStyles, useTheme } from "@/src/theme";
import { formatCurrency, initials } from "@/src/utils/format";
import { categoryMeta, CategoryId, getSummary, VaultRecord } from "@/src/vault/schema";
import { useVault } from "@/src/vault/VaultContext";

interface RecordCardProps {
  category: CategoryId;
  record: VaultRecord;
  icon: string;
  onPress: () => void;
}

export function RecordCard({ category, record, icon, onPress }: RecordCardProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const s = getSummary(category, record);
  const { data } = useVault();
  const tint = categoryMeta(data, category).tint;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      testID={`record-card-${record.id}`}
    >
      <View style={[styles.badge, { backgroundColor: `${tint}1F` }]}>
        {category === "credentials" ? (
          <Text style={[styles.badgeText, { color: tint }]}>{initials(s.title)}</Text>
        ) : (
          <Ionicons name={icon as any} size={22} color={tint} />
        )}
      </View>
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={1}>
          {s.title}
        </Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          {s.subtitle}
        </Text>
      </View>
      <View style={styles.right}>
        {s.amount !== undefined ? (
          <>
            <Text style={[styles.amount, s.negative && styles.amountNegative]} numberOfLines={1}>
              {formatCurrency(s.amount)}
            </Text>
            <Text style={styles.amountLabel}>{s.amountLabel}</Text>
          </>
        ) : record.favorite ? (
          <Ionicons name="star" size={18} color="#F59E0B" />
        ) : (
          <Ionicons name="chevron-forward" size={18} color={colors.muted} />
        )}
      </View>
    </Pressable>
  );
}

const useStyles = makeStyles((colors) => ({
  card: {
    ...glassStyle(colors),
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 18,
    padding: 12,
  },
  pressed: { opacity: 0.7 },
  badge: {
    width: 46,
    height: 46,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: { color: colors.brandPrimary, fontFamily: fonts.bold, fontSize: 16 },
  body: { flex: 1 },
  title: { color: colors.onSurface, fontFamily: fonts.semibold, fontSize: 16 },
  subtitle: { color: colors.muted, fontFamily: fonts.regular, fontSize: 13, marginTop: 2 },
  right: { alignItems: "flex-end", maxWidth: 130 },
  amount: { color: colors.onSurface, fontFamily: fonts.bold, fontSize: 15 },
  amountNegative: { color: colors.warning },
  amountLabel: { color: colors.muted, fontFamily: fonts.regular, fontSize: 11, marginTop: 1 },
}));
