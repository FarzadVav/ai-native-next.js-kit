import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import LinkButton from "@/shared/ui/link-button";
import { createLogger } from "@/services/logging/logging";
import ProductForm from "../forms/product-form";
import { getAdminProductById } from "@/features/admin/functions/admin.get-product.function";

type AdminProductEditorProps = {
  currentUserId: string;
  editId?: string;
};

async function AdminProductEditor({ currentUserId, editId }: AdminProductEditorProps) {
  const log = createLogger("shop", currentUserId);

  if (editId) {
    const result = await getAdminProductById(editId);

    if (!result.success || !result.data) {
      log.warn("Admin edit product page target not found", { editId });
      return (
        <Flex direction="col" gap="md">
          <Text variant="heading" render="h1">
            محصول یافت نشد
          </Text>
          <Text variant="sub-text">
            {result.success ? "محصول موردنظر پیدا نشد." : result.message}
          </Text>
          <LinkButton href="/admin/products" variant="outline">
            بازگشت به لیست محصولات
          </LinkButton>
        </Flex>
      );
    }

    log.info("Admin edit product page rendered", { productId: result.data.id });
    return (
      <Flex direction="col" gap="lg" alignItems="stretch">
        <Flex direction="col" gap="sm">
          <Text variant="heading" render="h1">
            ویرایش محصول
          </Text>
          <Text variant="sub-text">ویرایش اطلاعات {result.data.title}</Text>
        </Flex>

        <ProductForm
          key={result.data.id}
          mode="edit"
          initialProduct={result.data}
          currentUserId={currentUserId}
        />
      </Flex>
    );
  }

  log.info("Admin create product page rendered");
  return (
    <Flex direction="col" gap="lg" alignItems="stretch">
      <Flex direction="col" gap="sm">
        <Text variant="heading" render="h1">
          افزودن محصول
        </Text>
        <Text variant="sub-text">ایجاد محصول جدید برای خرید مستقیم</Text>
      </Flex>

      <ProductForm key="new" mode="create" currentUserId={currentUserId} />
    </Flex>
  );
}

export default AdminProductEditor;
