import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import { Card, CardContent, CardFooter, CardHeader } from "@/shared/ui/card";
import LinkButton from "@/shared/ui/link-button";
import { Separator } from "@/shared/ui/separator";
import { formatShopPrice } from "../shop.helpers";
import { getAdminOrdersSummary } from "@/features/admin/functions/admin.get-orders-summary.function";

async function AdminOrdersSummaryCard() {
  const result = await getAdminOrdersSummary();

  if (!result.success || !result.data) {
    return (
      <Card className="justify-between">
        <CardHeader>
          <Text variant="title">سفارش‌ها</Text>
          <Text variant="sub-text">{result.message}</Text>
        </CardHeader>
      </Card>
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
    <Card className="justify-between">
      <CardHeader>
        <Flex direction="col" gap="sm">
          <Text variant="sub-text">سفارش‌ها</Text>
          <Text variant="heading" render="h2">
            {totalOrders}
          </Text>
          <Text variant="sub-text">
            درآمد: {revenueParts.length > 0 ? revenueParts.join(" + ") : formatShopPrice(0, "IRT")}
          </Text>
        </Flex>
      </CardHeader>

      <Separator />

      <CardContent>
        <Flex direction="col" gap="sm" alignItems="stretch">
          <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="sm">
            <Text variant="sub-text">در انتظار پرداخت</Text>
            <Text>{pendingOrders}</Text>
          </Flex>
          <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="sm">
            <Text variant="sub-text">پرداخت شده / در حال انجام</Text>
            <Text>{paidOrProcessingOrders}</Text>
          </Flex>
          <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="sm">
            <Text variant="sub-text">تکمیل‌شده</Text>
            <Text>{finishedOrders}</Text>
          </Flex>
          <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="sm">
            <Text variant="sub-text">ناموفق / لغو / بازگشت وجه</Text>
            <Text>{issueOrders}</Text>
          </Flex>
        </Flex>
      </CardContent>

      <CardFooter className="gap-space-md flex-wrap justify-between">
        <LinkButton href="/admin/orders" variant="outline">
          مدیریت سفارش‌ها
        </LinkButton>
      </CardFooter>
    </Card>
  );
}

export default AdminOrdersSummaryCard;
