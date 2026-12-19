import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import UserOrdersTable from "./user-orders-table";
import { getUserOrders } from "../functions/shop.get-user-orders.function";

type UserOrdersSectionProps = {
  userId: string;
};

async function UserOrdersSection({ userId }: UserOrdersSectionProps) {
  const result = await getUserOrders();

  if (!result.success) {
    return (
      <Flex direction="col" gap="sm">
        <Text variant="title">سفارش‌های من</Text>
        <Text variant="sub-text">{result.message}</Text>
      </Flex>
    );
  }

  return <UserOrdersTable orders={result.data ?? []} userId={userId} />;
}

export default UserOrdersSection;
