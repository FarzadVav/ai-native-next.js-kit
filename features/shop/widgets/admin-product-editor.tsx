import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import LinkButton from "@/shared/ui/link-button";
import { createLogger } from "@/services/logging/logging";
import ProductForm from "../forms/product-form";
import { getAdminProductById } from "../functions/shop.admin-get-product.function";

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
            Product Not Found
          </Text>
          <Text variant="sub-text">
            {result.success ? "The requested product could not be found." : result.message}
          </Text>
          <LinkButton href="/admin/products" variant="outline">
            Back to Products
          </LinkButton>
        </Flex>
      );
    }

    log.info("Admin edit product page rendered", { productId: result.data.id });
    return (
      <Flex direction="col" gap="lg" className="w-full">
        <Flex direction="col" gap="sm">
          <Text variant="heading" render="h1">
            Edit Product
          </Text>
          <Text variant="sub-text">Update details for {result.data.title}</Text>
        </Flex>

        <div className="w-full">
          <ProductForm
            key={result.data.id}
            mode="edit"
            initialProduct={result.data}
            currentUserId={currentUserId}
          />
        </div>
      </Flex>
    );
  }

  log.info("Admin create product page rendered");
  return (
    <Flex direction="col" gap="lg" className="w-full">
      <Flex direction="col" gap="sm">
        <Text variant="heading" render="h1">
          Add Product
        </Text>
        <Text variant="sub-text">Create a new simple product for direct purchase</Text>
      </Flex>

      <div className="w-full">
        <ProductForm key="new" mode="create" currentUserId={currentUserId} />
      </div>
    </Flex>
  );
}

export default AdminProductEditor;
