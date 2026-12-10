import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import { Card, CardContent, CardFooter, CardHeader } from "@/shared/ui/card";
import LinkButton from "@/shared/ui/link-button";
import { Separator } from "@/shared/ui/separator";
import StatusBadge from "./status-badge";
import { formatShopPrice } from "../shop.helpers";
import { verifyPaymentCallback } from "../functions/shop.verify-callback.function";

type PaymentCallbackViewProps = {
  authority: string | null;
  status: string | null;
};

async function PaymentCallbackView({ authority, status }: PaymentCallbackViewProps) {
  const result = await verifyPaymentCallback({ authority, status });

  if (!result.success || !result.data) {
    return (
      <Card className="w-full">
        <CardHeader>
          <Text variant="heading" render="h1">
            Payment Verification Error
          </Text>
          <Text variant="sub-text">{result.message}</Text>
        </CardHeader>
        <CardFooter className="gap-space-md flex-wrap">
          <LinkButton href="/shop">Back to Shop</LinkButton>
          <LinkButton href="/user/orders" variant="outline">
            My Orders
          </LinkButton>
        </CardFooter>
      </Card>
    );
  }

  const { order, outcome, message } = result.data;
  const heading =
    outcome === "paid"
      ? "Payment Successful"
      : outcome === "already_paid"
        ? "Payment Already Verified"
        : outcome === "cancelled"
          ? "Payment Cancelled"
          : "Payment Failed";

  return (
    <Card className="w-full">
      <CardHeader>
        <Text variant="heading" render="h1">
          {heading}
        </Text>
        <Text variant="sub-text">{message}</Text>
      </CardHeader>

      <Separator />

      <CardContent>
        <Flex direction="col" gap="sm" className="w-full text-sm">
          <Flex className="w-full" justifyBetween="space-between" alignItems="center">
            <Text variant="sub-text">Order ID</Text>
            <span className="font-mono text-xs">{order.id}</span>
          </Flex>
          <Flex className="w-full" justifyBetween="space-between" alignItems="center">
            <Text variant="sub-text">Product</Text>
            <span className="font-medium">{order.productTitle}</span>
          </Flex>
          <Flex className="w-full" justifyBetween="space-between" alignItems="center">
            <Text variant="sub-text">Amount</Text>
            <span className="font-medium">{formatShopPrice(order.amount, order.currency)}</span>
          </Flex>
          <Flex className="w-full" justifyBetween="space-between" alignItems="center">
            <Text variant="sub-text">Order Status</Text>
            <StatusBadge kind="order" status={order.status} />
          </Flex>
          <Flex className="w-full" justifyBetween="space-between" alignItems="center">
            <Text variant="sub-text">Payment Status</Text>
            <StatusBadge kind="payment" status={order.payment.status} />
          </Flex>
          {order.payment.refId ? (
            <Flex className="w-full" justifyBetween="space-between" alignItems="center">
              <Text variant="sub-text">Ref ID</Text>
              <span className="font-mono text-xs">{order.payment.refId}</span>
            </Flex>
          ) : null}
          {order.payment.cardPan ? (
            <Flex className="w-full" justifyBetween="space-between" alignItems="center">
              <Text variant="sub-text">Card</Text>
              <span className="font-mono text-xs">{order.payment.cardPan}</span>
            </Flex>
          ) : null}
          {order.payment.authority ? (
            <Flex className="w-full" justifyBetween="space-between" alignItems="center">
              <Text variant="sub-text">Authority</Text>
              <span className="font-mono text-xs">{order.payment.authority}</span>
            </Flex>
          ) : null}
        </Flex>
      </CardContent>

      <Separator />

      <CardFooter className="gap-space-md flex-wrap">
        <LinkButton href="/user/orders">View My Orders</LinkButton>
        <LinkButton href="/shop" variant="outline">
          Back to Shop
        </LinkButton>
      </CardFooter>
    </Card>
  );
}

export default PaymentCallbackView;
