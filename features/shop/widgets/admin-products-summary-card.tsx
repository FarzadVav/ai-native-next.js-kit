import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import { Card, CardContent, CardFooter, CardHeader } from "@/shared/ui/card";
import LinkButton from "@/shared/ui/link-button";
import { Separator } from "@/shared/ui/separator";
import { getAdminProductsSummary } from "../functions/shop.admin-get-products-summary.function";

async function AdminProductsSummaryCard() {
  const result = await getAdminProductsSummary();

  if (!result.success || !result.data) {
    return (
      <Card className="justify-between">
        <CardHeader>
          <Text variant="title">Products</Text>
          <Text variant="sub-text">{result.message}</Text>
        </CardHeader>
      </Card>
    );
  }

  const { totalProducts, activeProducts, inactiveProducts } = result.data;

  return (
    <Card className="justify-between">
      <CardHeader>
        <Flex direction="col" gap="sm" className="w-full">
          <Text variant="sub-text">Products</Text>
          <Text variant="heading" render="h2">
            {totalProducts}
          </Text>
          <Text variant="sub-text">
            {totalProducts === 1 ? "Product in catalog" : "Products in catalog"}
          </Text>
        </Flex>
      </CardHeader>

      <Separator />

      <CardContent>
        <Flex direction="col" gap="sm" className="w-full">
          <Flex className="w-full" alignItems="center" justifyBetween="space-between">
            <Text variant="sub-text">Active</Text>
            <Text>{activeProducts}</Text>
          </Flex>
          <Flex className="w-full" alignItems="center" justifyBetween="space-between">
            <Text variant="sub-text">Inactive</Text>
            <Text>{inactiveProducts}</Text>
          </Flex>
        </Flex>
      </CardContent>

      <CardFooter className="gap-space-md flex-wrap justify-between">
        <LinkButton href="/admin/products" variant="outline">
          Manage Products
        </LinkButton>
        <LinkButton href="/admin/products/new" size="sm">
          Add Product
        </LinkButton>
      </CardFooter>
    </Card>
  );
}

export default AdminProductsSummaryCard;
