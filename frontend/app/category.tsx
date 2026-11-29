import { useLocalSearchParams } from "expo-router";

import { CategoryScreen } from "@/src/components/records/CategoryScreen";
import { CategoryId } from "@/src/vault/schema";

// Category list screen, opened from the Categories tab (built-in and user-created categories).
export default function CategoryRoute() {
  const { category } = useLocalSearchParams<{ category: CategoryId }>();
  return <CategoryScreen category={category} showBack />;
}
