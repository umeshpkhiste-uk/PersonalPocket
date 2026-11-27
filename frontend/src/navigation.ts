import { Href, router } from "expo-router";
import { Platform } from "react-native";

// iOS 26+ gets native liquid-glass tabs; everything else uses the classic JS tab bar.
export const usesNativeTabs =
  Platform.OS === "ios" && parseInt(String(Platform.Version), 10) >= 26;

// router.back() throws "GO_BACK was not handled" when there's no history — e.g. after a
// page refresh on web lands directly on a pushed screen. Fall back to a sensible tab instead.
export function goBack(fallback: Href = "/(tabs)") {
  if (router.canGoBack()) router.back();
  else router.replace(fallback);
}
