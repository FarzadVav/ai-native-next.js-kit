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

const DATE_FORMATTER = new Intl.DateTimeFormat("fa-IR", {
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
          <CardTitle>سفارش‌های من</CardTitle>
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
        <CardTitle>خلاصه سفارش‌ها</CardTitle>
        <CardDescription>
          مجموع خرید: {spentParts.length > 0 ? spentParts.join(" + ") : formatShopPrice(0, "IRT")}
        </CardDescription>
        <CardAction>
          <Flex alignItems="center" gap="sm" wrap="wrap">
            <LinkButton href="/user/orders" variant="outline">
              مشاهده سفارش‌ها
            </LinkButton>
            <LinkButton href="/user/payments" variant="outline">
              مشاهده پرداخت‌ها
            </LinkButton>
            <LinkButton href="/#buy-stars">خرید استارز</LinkButton>
          </Flex>
        </CardAction>
      </CardHeader>

      <CardContent>
        <Grid cols={{ base: 2, sm: 4 }}>
          <Card size="sm" className="bg-background">
            <CardContent>
              <Flex direction="col" gap="sm">
                <Text variant="sub-text">کل سفارش‌ها</Text>
                <Text variant="title">{totalOrders}</Text>
              </Flex>
            </CardContent>
          </Card>
          <Card size="sm" className="bg-background">
            <CardContent>
              <Flex direction="col" gap="sm">
                <Text variant="sub-text">در انتظار پرداخت</Text>
                <Text variant="title">{pendingOrders}</Text>
              </Flex>
            </CardContent>
          </Card>
          <Card size="sm" className="bg-background">
            <CardContent>
              <Flex direction="col" gap="sm">
                <Text variant="sub-text">پرداخت شده / در حال انجام</Text>
                <Text variant="title">{activeOrders}</Text>
              </Flex>
            </CardContent>
          </Card>
          <Card size="sm" className="bg-background">
            <CardContent>
              <Flex direction="col" gap="sm">
                <Text variant="sub-text">تکمیل‌شده</Text>
                <Text variant="title">{finishedOrders}</Text>
              </Flex>
            </CardContent>
          </Card>
        </Grid>
      </CardContent>

      <Separator />

      <CardFooter className="gap-space-md flex-wrap justify-between">
        {latestOrder ? (
          <>
            <Flex direction="col" gap="sm">
              <Text variant="sub-text">آخرین سفارش</Text>
              <Text>{latestOrder.productTitle}</Text>
              <Text variant="sub-text">
                {formatShopPrice(latestOrder.amount, latestOrder.currency)} ·{" "}
                {DATE_FORMATTER.format(new Date(latestOrder.createdAt))}
              </Text>
            </Flex>

            <StatusBadge kind="order" status={latestOrder.status} />
          </>
        ) : (
          <Text variant="sub-text">هنوز هیچ سفارشی ثبت نکرده‌اید.</Text>
        )}
      </CardFooter>
    </Card>
  );
}

export default UserOrdersSummaryCard;
