import { Ionicons } from "@react-native-vector-icons/ionicons";
import { Pressable, Text, View } from "react-native";

import { glassStyle, makeStyles } from "@/src/theme";
import { fonts } from "@/src/typography";

export interface Stat {
  icon: string;
  tint: string;
  value: string;
  label: string;
  onPress?: () => void;
}

/** 2×2 glass stat tiles on Home. */
export function StatsGrid({ stats }: { stats: Stat[] }) {
  const styles = useStyles();
  return (
    <View style={styles.grid}>
      {stats.map((s) => (
        <Pressable
          key={s.label}
          onPress={s.onPress}
          style={({ pressed }) => [styles.stat, pressed && { opacity: 0.8 }]}
          accessibilityRole="button"
          accessibilityLabel={`${s.label}: ${s.value}`}
        >
          <Ionicons name={s.icon as any} size={26} color={s.tint} />
          <Text style={styles.value}>{s.value}</Text>
          <Text style={styles.label}>{s.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  stat: { ...glassStyle(colors), flexBasis: "46%", flexGrow: 1, borderRadius: 20, paddingVertical: 16, alignItems: "center", gap: 4 },
  value: { color: colors.onSurface, fontFamily: fonts.bold, fontSize: 22, marginTop: 2 },
  label: { color: colors.muted, fontFamily: fonts.medium, fontSize: 12.5 },
}));
