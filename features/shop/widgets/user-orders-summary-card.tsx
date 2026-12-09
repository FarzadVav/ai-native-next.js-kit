import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import LinkButton from "@/shared/ui/link-button";
import { Separator } from "@/shared/ui/separator";
import StatusBadge from "./status-badge";
import { formatShopPrice } from "../shop.helpers";
import { getUserOrdersSummary } from "../functions/shop.get-user-orders-summary.function";

const DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

async function UserOrdersSummaryCard() {
  const result = await getUserOrdersSummary();

  if (!result.success || !result.data) {
    return (
      <div className="bg-card rounded-2xl border p-6">
        <Flex direction="col" gap="sm">
          <Text variant="title">My Orders</Text>
          <Text variant="sub-text">{result.message}</Text>
        </Flex>
      </div>
    );
  }

  const { totalOrders, pendingOrders, activeOrders, finishedOrders, spentByCurrency, latestOrder } =
    result.data;

  const spentParts: string[] = [];
  if (spentByCurrency.IRT > 0) {
    spentParts.push(formatShopPrice(spentByCurrency.IRT, "IRT"));
  }
  if (spentByCurrency.IRR > 0) {
    spentParts.push(formatShopPrice(spentByCurrency.IRR, "IRR"));
  }

  return (
    <div className="bg-card gap-space-md flex flex-col rounded-2xl border p-6">
      <Flex className="w-full" alignItems="center" justifyBetween="space-between" wrap="wrap">
        <Flex direction="col" gap="sm">
          <Text variant="title">Orders Summary</Text>
          <Text variant="sub-text">
            Total spent:{" "}
            {spentParts.length > 0 ? spentParts.join(" + ") : formatShopPrice(0, "IRT")}
          </Text>
        </Flex>

        <Flex alignItems="center" gap="sm" wrap="wrap">
          <LinkButton href="/user/orders" variant="outline">
            View My Orders
          </LinkButton>
          <LinkButton href="/shop">Browse Shop</LinkButton>
        </Flex>
      </Flex>

      <div className="gap-space-md grid grid-cols-2 sm:grid-cols-4">
        <div className="bg-background rounded-xl border p-4">
          <Text variant="sub-text">Total Orders</Text>
          <Text className="mt-1 text-2xl font-bold">{totalOrders}</Text>
        </div>
        <div className="bg-background rounded-xl border p-4">
          <Text variant="sub-text">Pending</Text>
          <Text className="mt-1 text-2xl font-bold">{pendingOrders}</Text>
        </div>
        <div className="bg-background rounded-xl border p-4">
          <Text variant="sub-text">Paid / Processing</Text>
          <Text className="mt-1 text-2xl font-bold">{activeOrders}</Text>
        </div>
        <div className="bg-background rounded-xl border p-4">
          <Text variant="sub-text">Finished</Text>
          <Text className="mt-1 text-2xl font-bold">{finishedOrders}</Text>
        </div>
      </div>

      {latestOrder ? (
        <>
          <Separator />
          <Flex className="w-full" alignItems="center" justifyBetween="space-between" wrap="wrap">
            <Flex direction="col" gap="sm">
              <Text variant="sub-text">Latest Order</Text>
              <Text className="font-medium">{latestOrder.productTitle}</Text>
              <Text variant="sub-text">
                {formatShopPrice(latestOrder.amount, latestOrder.currency)} ·{" "}
                {DATE_FORMATTER.format(new Date(latestOrder.createdAt))}
              </Text>
            </Flex>

            <StatusBadge kind="order" status={latestOrder.status} />
          </Flex>
        </>
      ) : (
        <>
          <Separator />
          <Text variant="sub-text">You have not placed any orders yet.</Text>
        </>
      )}
    </div>
  );
}

export default UserOrdersSummaryCard;
