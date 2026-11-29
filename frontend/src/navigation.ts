import { Href, router } from "expo-router";

// router.back() throws "GO_BACK was not handled" when there's no history — e.g. after a
// page refresh on web lands directly on a pushed screen. Fall back to a sensible tab instead.
export function goBack(fallback: Href = "/(tabs)") {
  if (router.canGoBack()) router.back();
  else router.replace(fallback);
}
