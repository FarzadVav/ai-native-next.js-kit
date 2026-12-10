import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import Grid from "@/shared/ui/grid";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/shared/ui/card";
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
      <Card>
        <CardHeader>
          <CardTitle>My Orders</CardTitle>
          <CardDescription>{result.message}</CardDescription>
        </CardHeader>
      </Card>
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
    <Card>
      <CardHeader>
        <CardTitle>Orders Summary</CardTitle>
        <CardDescription>
          Total spent: {spentParts.length > 0 ? spentParts.join(" + ") : formatShopPrice(0, "IRT")}
        </CardDescription>
        <CardAction>
          <Flex alignItems="center" gap="sm" wrap="wrap">
            <LinkButton href="/user/orders" variant="outline">
              View My Orders
            </LinkButton>
            <LinkButton href="/shop">Browse Shop</LinkButton>
          </Flex>
        </CardAction>
      </CardHeader>

      <CardContent>
        <Grid cols={{ base: 2, sm: 4 }}>
          <Card size="sm" className="bg-background">
            <CardContent>
              <Flex direction="col" gap="sm">
                <Text variant="sub-text">Total Orders</Text>
                <Text variant="title">{totalOrders}</Text>
              </Flex>
            </CardContent>
          </Card>
          <Card size="sm" className="bg-background">
            <CardContent>
              <Flex direction="col" gap="sm">
                <Text variant="sub-text">Pending</Text>
                <Text variant="title">{pendingOrders}</Text>
              </Flex>
            </CardContent>
          </Card>
          <Card size="sm" className="bg-background">
            <CardContent>
              <Flex direction="col" gap="sm">
                <Text variant="sub-text">Paid / Processing</Text>
                <Text variant="title">{activeOrders}</Text>
              </Flex>
            </CardContent>
          </Card>
          <Card size="sm" className="bg-background">
            <CardContent>
              <Flex direction="col" gap="sm">
                <Text variant="sub-text">Finished</Text>
                <Text variant="title">{finishedOrders}</Text>
              </Flex>
            </CardContent>
          </Card>
        </Grid>
      </CardContent>

      <Separator />

      <CardFooter>
        {latestOrder ? (
          <Flex className="w-full" alignItems="center" justifyBetween="space-between" wrap="wrap">
            <Flex direction="col" gap="sm">
              <Text variant="sub-text">Latest Order</Text>
              <Text>{latestOrder.productTitle}</Text>
              <Text variant="sub-text">
                {formatShopPrice(latestOrder.amount, latestOrder.currency)} ·{" "}
                {DATE_FORMATTER.format(new Date(latestOrder.createdAt))}
              </Text>
            </Flex>

            <StatusBadge kind="order" status={latestOrder.status} />
          </Flex>
        ) : (
          <Text variant="sub-text">You have not placed any orders yet.</Text>
        )}
      </CardFooter>
    </Card>
  );
}

export default UserOrdersSummaryCard;
