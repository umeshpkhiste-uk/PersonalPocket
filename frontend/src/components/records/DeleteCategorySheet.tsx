import { ConfirmSheet } from "@/src/components/shared/ConfirmSheet";
import { useToast } from "@/src/components/shared/Toast";
import { categoryMeta, CategoryId, isBuiltinCategory, recordsOf } from "@/src/vault/schema";
import { useVault } from "@/src/vault/VaultContext";

/** The one confirm popup used by every "delete category" button. */
export function DeleteCategorySheet({
  category,
  onClose,
  onDeleted,
}: {
  category: CategoryId | null;
  onClose: () => void;
  onDeleted?: () => void;
}) {
  const { data, deleteCategory } = useVault();
  const toast = useToast();
  const meta = category ? categoryMeta(data, category) : null;
  const count = category ? recordsOf(data, category).length : 0;
  const entries = `${count} ${count === 1 ? "entry" : "entries"}`;
  const message = count
    ? `“${meta?.title}” has ${entries}. Deleting it permanently removes the category and all ${entries} from your vault. This can't be undone.`
    : `“${meta?.title}” has no entries. Deleting it removes the category from your list.`;
  const readd = category && isBuiltinCategory(category) ? " You can add it back later with Add Category." : "";

  return (
    <ConfirmSheet
      visible={!!category}
      destructive
      icon="trash-outline"
      title="Delete this category permanently?"
      message={message + readd}
      confirmLabel={count ? `Delete Category & ${entries}` : "Delete Category"}
      onConfirm={async () => {
        if (!category) return;
        const title = meta?.title;
        onClose();
        await deleteCategory(category);
        toast.show(`${title} deleted`, "success");
        onDeleted?.();
      }}
      onCancel={onClose}
    />
  );
}
