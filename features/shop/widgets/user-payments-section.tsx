import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import UserPaymentsTable from "./user-payments-table";
import { getUserOrders } from "../functions/shop.get-user-orders.function";

type UserPaymentsSectionProps = {
  userId: string;
};

async function UserPaymentsSection({ userId }: UserPaymentsSectionProps) {
  const result = await getUserOrders();

  if (!result.success) {
    return (
      <Flex direction="col" gap="sm">
        <Text variant="title">پرداخت‌های من</Text>
        <Text variant="sub-text">{result.message}</Text>
      </Flex>
    );
  }

  return <UserPaymentsTable orders={result.data ?? []} userId={userId} />;
}

export default UserPaymentsSection;
