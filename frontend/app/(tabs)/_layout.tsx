import { Tabs } from "expo-router";

import { CenterFabTabBar } from "@/src/components/shared/CenterFabTabBar";

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <CenterFabTabBar {...props} />}>
      <Tabs.Screen name="index" options={{ title: "Home" }} />
      <Tabs.Screen name="categories" options={{ title: "Categories" }} />
      <Tabs.Screen name="favorites" options={{ title: "Favorites" }} />
      <Tabs.Screen name="more" options={{ title: "Settings" }} />
    </Tabs>
  );
}
