import { Ionicons } from "@react-native-vector-icons/ionicons";
import Constants from "expo-constants";
import { useLocalSearchParams } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ScreenBackground } from "@/src/components/shared/ScreenBackground";
import { AppLogo, IconTile, OutlineButton } from "@/src/components/shared/ui";
import { PRIVACY_URL, SUPPORT_EMAIL, TERMS_URL } from "@/src/constants";
import { fonts } from "@/src/typography";
import { goBack } from "@/src/navigation";
import { glassStyle, makeStyles, useTheme } from "@/src/theme";

type Page = "about" | "privacy" | "terms" | "help";

interface Section {
  icon: string;
  tint: string;
  title: string;
  body: string;
}

const PAGES: Record<Page, { title: string; sections: Section[]; full?: { label: string; url: string } }> = {
  about: {
    title: "About App",
    sections: [
      {
        icon: "wallet-outline",
        tint: "#2563EB",
        title: "Your personal vault",
        body: "PersonalPocket keeps your credentials, bank and investment records, loans, notes, keys, IDs and licenses in one place, protected by your PIN.",
      },
      {
        icon: "lock-closed-outline",
        tint: "#16A34A",
        title: "Encrypted on your device",
        body: "Everything is AES-encrypted with a key derived from your 6-digit PIN. Without the PIN, the stored data can't be read.",
      },
      {
        icon: "cloud-offline-outline",
        tint: "#7C3AED",
        title: "Works offline",
        body: "There is no account and no server. Your vault lives only on this device and in backups you choose to export.",
      },
    ],
  },
  privacy: {
    title: "Privacy Policy",
    sections: [
      {
        icon: "eye-off-outline",
        tint: "#2563EB",
        title: "We don't collect your data",
        body: "PersonalPocket has no analytics, tracking or advertising, and never sends your records to any bank, broker or third party.",
      },
      {
        icon: "phone-portrait-outline",
        tint: "#16A34A",
        title: "Stored only on this device",
        body: "Your vault is saved in this device's storage (on the web, this browser's storage), encrypted with your PIN.",
      },
      {
        icon: "download-outline",
        tint: "#0891B2",
        title: "Backups are yours",
        body: "Exported backups stay encrypted with the PIN you had when you made them. Keep backup files private — anyone with the file and that PIN can open it.",
      },
      {
        icon: "trash-outline",
        tint: "#DC2626",
        title: "Deleting your data",
        body: "Delete one item from its page, a whole category with the bin on its card, or everything with Settings → Delete All Data. Deleted data can't be recovered without a backup.",
      },
      {
        icon: "finger-print",
        tint: "#7C3AED",
        title: "Fingerprint stays on your device",
        body: "Your phone checks your fingerprint or face; the app only learns whether it matched. Biometric data never reaches the app.",
      },
    ],
    full: { label: "Read the full Privacy Policy", url: PRIVACY_URL },
  },
  terms: {
    title: "Terms & Conditions",
    sections: [
      {
        icon: "person-outline",
        tint: "#2563EB",
        title: "Personal use",
        body: "PersonalPocket is licensed to you for personal, non-commercial use. It stores records; it doesn't move money or give financial advice.",
      },
      {
        icon: "key-outline",
        tint: "#DC2626",
        title: "Your PIN can't be recovered",
        body: "Your PIN is the encryption key and we never have a copy. If you forget it, the vault can't be opened — keep a backup and remember its PIN.",
      },
      {
        icon: "cloud-upload-outline",
        tint: "#0891B2",
        title: "Backups are your responsibility",
        body: "Your data lives only on your device. If the device is lost or reset without a backup, the data is gone.",
      },
      {
        icon: "alert-circle-outline",
        tint: "#F59E0B",
        title: "Provided as is",
        body: "The app is provided without warranties, and our liability is limited as far as the law allows. Indian law governs these terms.",
      },
    ],
    full: { label: "Read the full Terms & Conditions", url: TERMS_URL },
  },
  help: {
    title: "Help & Support",
    sections: [
      {
        icon: "add-circle-outline",
        tint: "#2563EB",
        title: "Adding items",
        body: "Tap the + in the middle of the bottom bar and pick a category, or open a category and tap + there.",
      },
      {
        icon: "folder-open-outline",
        tint: "#7C3AED",
        title: "Your own categories",
        body: "Categories tab → Add Category at the bottom. Name it, pick an icon and colour. To delete any category, tap the bin on its card (or at the top of the category). You'll be asked first, and its entries are deleted with it. Deleted built-in categories can be added back by name.",
      },
      {
        icon: "star-outline",
        tint: "#F59E0B",
        title: "Favorites",
        body: "Open any item and tap the star at the top (next to edit and delete). Favorites appear in the Favorites tab and are starred in lists.",
      },
      {
        icon: "key-outline",
        tint: "#7C3AED",
        title: "Forgot your PIN?",
        body: "Your PIN is the encryption key, so it can't be recovered. If it's lost, use Delete All Data to start over, then restore a backup whose PIN you remember.",
      },
      {
        icon: "cloud-upload-outline",
        tint: "#0891B2",
        title: "Moving to a new device",
        body: "Export an encrypted backup in Settings, then on the new device use Restore Backup with that file and the PIN you had when exporting.",
      },
      {
        icon: "mail-outline",
        tint: "#16A34A",
        title: "Contact support",
        body: `Questions or problems? Email ${SUPPORT_EMAIL}. Never send your PIN or backup files.`,
      },
    ],
  },
};

export default function Info() {
  const styles = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { page } = useLocalSearchParams<{ page: Page }>();
  const content = PAGES[page] ?? PAGES.about;

  return (
    <View style={styles.screen}>
      <ScreenBackground />
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={() => goBack("/(tabs)/more")} style={styles.iconBtn} hitSlop={8} accessibilityLabel="Back" testID="info-back">
          <Ionicons name="arrow-back" size={24} color={colors.onSurface} />
        </Pressable>
        <Text style={styles.headerTitle}>{content.title}</Text>
        <View style={styles.iconBtn} />
      </View>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]} showsVerticalScrollIndicator={false}>
        {page === "about" ? (
          <View style={styles.hero}>
            <AppLogo size={96} />
            <Text style={styles.version}>Version {Constants.expoConfig?.version ?? "1.0.0"}</Text>
          </View>
        ) : null}
        {content.sections.map((s) => (
          <View key={s.title} style={styles.card}>
            <IconTile icon={s.icon} tint={s.tint} size={42} />
            <View style={{ flex: 1, gap: 3 }}>
              <Text style={styles.cardTitle}>{s.title}</Text>
              <Text style={styles.cardBody}>{s.body}</Text>
            </View>
          </View>
        ))}
        {content.full ? (
          <OutlineButton
            label={content.full.label}
            icon="open-outline"
            onPress={() => WebBrowser.openBrowserAsync(content.full!.url).catch(() => {})}
            testID="info-full-link"
          />
        ) : null}
      </ScrollView>
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  screen: { flex: 1, backgroundColor: colors.surface },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 12, paddingBottom: 4 },
  iconBtn: { width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center" },
  headerTitle: { color: colors.onSurface, fontFamily: fonts.bold, fontSize: 20 },
  content: { paddingHorizontal: 18, gap: 12, paddingTop: 8 },
  hero: { alignItems: "center", gap: 10, paddingVertical: 8 },
  version: { color: colors.muted, fontFamily: fonts.medium, fontSize: 13 },
  card: { ...glassStyle(colors), flexDirection: "row", gap: 14, borderRadius: 20, padding: 16 },
  cardTitle: { color: colors.onSurface, fontFamily: fonts.semibold, fontSize: 15 },
  cardBody: { color: colors.onSurfaceTertiary, fontFamily: fonts.regular, fontSize: 13.5, lineHeight: 20 },
}));
