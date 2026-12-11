import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import AdminProductsTable from "./admin-products-table";
import { getAdminProducts } from "@/features/admin/functions/admin.get-products.function";

type AdminProductsSectionProps = {
  currentUserId: string;
};

async function AdminProductsSection({ currentUserId }: AdminProductsSectionProps) {
  const result = await getAdminProducts();

  if (!result.success) {
    return (
      <Flex direction="col" gap="sm">
        <Text variant="title">Products</Text>
        <Text variant="sub-text">{result.message}</Text>
      </Flex>
    );
  }

  return <AdminProductsTable products={result.data ?? []} currentUserId={currentUserId} />;
}

export default AdminProductsSection;
