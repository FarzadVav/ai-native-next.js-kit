import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import AdminOrdersTable from "./admin-orders-table";
import { getAdminOrders } from "@/features/admin/functions/admin.get-orders.function";

type AdminOrdersSectionProps = {
  currentUserId: string;
};

async function AdminOrdersSection({ currentUserId }: AdminOrdersSectionProps) {
  const result = await getAdminOrders();

  if (!result.success) {
    return (
      <Flex direction="col" gap="sm">
        <Text variant="title">سفارش‌ها</Text>
        <Text variant="sub-text">{result.message}</Text>
      </Flex>
    );
  }

  return <AdminOrdersTable orders={result.data ?? []} currentUserId={currentUserId} />;
}

export default AdminOrdersSection;
