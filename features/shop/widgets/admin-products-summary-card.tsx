import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import LinkButton from "@/shared/ui/link-button";
import { Separator } from "@/shared/ui/separator";
import { getAdminProductsSummary } from "../functions/shop.admin-get-products-summary.function";

async function AdminProductsSummaryCard() {
  const result = await getAdminProductsSummary();

  if (!result.success || !result.data) {
    return (
      <div className="bg-card flex flex-col justify-between rounded-2xl border p-6">
        <Flex direction="col" gap="sm">
          <Text variant="title">Products</Text>
          <Text variant="sub-text">{result.message}</Text>
        </Flex>
      </div>
    );
  }

  const { totalProducts, activeProducts, inactiveProducts } = result.data;

  return (
    <div className="bg-card gap-space-md flex flex-col justify-between rounded-2xl border p-6">
      <Flex direction="col" gap="sm" className="w-full">
        <Text variant="sub-text">Products</Text>
        <Text variant="heading" render="h2">
          {totalProducts}
        </Text>
        <Text variant="sub-text">
          {totalProducts === 1 ? "Product in catalog" : "Products in catalog"}
        </Text>
      </Flex>

      <Separator />

      <Flex direction="col" gap="sm" className="w-full">
        <Flex className="w-full" alignItems="center" justifyBetween="space-between">
          <Text variant="sub-text">Active</Text>
          <Text className="text-sm font-medium">{activeProducts}</Text>
        </Flex>
        <Flex className="w-full" alignItems="center" justifyBetween="space-between">
          <Text variant="sub-text">Inactive</Text>
          <Text className="text-sm font-medium">{inactiveProducts}</Text>
        </Flex>
      </Flex>

      <Flex className="w-full pt-2" alignItems="center" justifyBetween="space-between" wrap="wrap">
        <LinkButton href="/admin/products" variant="outline">
          Manage Products
        </LinkButton>
        <LinkButton href="/admin/products/new" size="sm">
          Add Product
        </LinkButton>
      </Flex>
    </div>
  );
}

export default AdminProductsSummaryCard;
