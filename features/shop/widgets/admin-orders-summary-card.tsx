import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import LinkButton from "@/shared/ui/link-button";
import { Separator } from "@/shared/ui/separator";
import { formatShopPrice } from "../shop.helpers";
import { getAdminOrdersSummary } from "../functions/shop.admin-get-orders-summary.function";

async function AdminOrdersSummaryCard() {
  const result = await getAdminOrdersSummary();

  if (!result.success || !result.data) {
    return (
      <div className="bg-card flex flex-col justify-between rounded-2xl border p-6">
        <Flex direction="col" gap="sm">
          <Text variant="title">Orders</Text>
          <Text variant="sub-text">{result.message}</Text>
        </Flex>
      </div>
    );
  }

  const {
    totalOrders,
    pendingOrders,
    paidOrProcessingOrders,
    finishedOrders,
    issueOrders,
    revenueByCurrency,
  } = result.data;

  const revenueParts: string[] = [];
  if (revenueByCurrency.IRT > 0) {
    revenueParts.push(formatShopPrice(revenueByCurrency.IRT, "IRT"));
  }
  if (revenueByCurrency.IRR > 0) {
    revenueParts.push(formatShopPrice(revenueByCurrency.IRR, "IRR"));
  }

  return (
    <div className="bg-card gap-space-md flex flex-col justify-between rounded-2xl border p-6">
      <Flex direction="col" gap="sm" className="w-full">
        <Text variant="sub-text">Orders</Text>
        <Text variant="heading" render="h2">
          {totalOrders}
        </Text>
        <Text variant="sub-text">
          Revenue: {revenueParts.length > 0 ? revenueParts.join(" + ") : formatShopPrice(0, "IRT")}
        </Text>
      </Flex>

      <Separator />

      <Flex direction="col" gap="sm" className="w-full">
        <Flex className="w-full" alignItems="center" justifyBetween="space-between">
          <Text variant="sub-text">Pending</Text>
          <Text className="text-sm font-medium">{pendingOrders}</Text>
        </Flex>
        <Flex className="w-full" alignItems="center" justifyBetween="space-between">
          <Text variant="sub-text">Paid / Processing</Text>
          <Text className="text-sm font-medium">{paidOrProcessingOrders}</Text>
        </Flex>
        <Flex className="w-full" alignItems="center" justifyBetween="space-between">
          <Text variant="sub-text">Finished</Text>
          <Text className="text-sm font-medium">{finishedOrders}</Text>
        </Flex>
        <Flex className="w-full" alignItems="center" justifyBetween="space-between">
          <Text variant="sub-text">Failed / Cancelled / Refunded</Text>
          <Text className="text-sm font-medium">{issueOrders}</Text>
        </Flex>
      </Flex>

      <Flex className="w-full pt-2" alignItems="center" justifyBetween="space-between" wrap="wrap">
        <LinkButton href="/admin/orders" variant="outline">
          Manage Orders
        </LinkButton>
      </Flex>
    </div>
  );
}

export default AdminOrdersSummaryCard;
