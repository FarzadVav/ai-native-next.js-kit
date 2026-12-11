import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import StatusBadge from "./status-badge";
import LinkButton from "@/shared/ui/link-button";
import { Separator } from "@/shared/ui/separator";
import { formatShopPrice } from "../shop.helpers";
import { Card, CardContent, CardFooter, CardHeader } from "@/shared/ui/card";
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
        <CardFooter>
          <Flex gap="md" wrap="wrap">
            <LinkButton href="/shop">Back to Shop</LinkButton>
            <LinkButton href="/user/orders" variant="outline">
              My Orders
            </LinkButton>
          </Flex>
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
        <Flex direction="col" gap="sm" alignItems="stretch">
          <Flex justifyBetween="space-between" alignItems="center">
            <Text variant="sub-text">Order ID</Text>
            <Text>{order.id}</Text>
          </Flex>
          <Flex justifyBetween="space-between" alignItems="center">
            <Text variant="sub-text">Product</Text>
            <Text>{order.productTitle}</Text>
          </Flex>
          <Flex justifyBetween="space-between" alignItems="center">
            <Text variant="sub-text">Amount</Text>
            <Text>{formatShopPrice(order.amount, order.currency)}</Text>
          </Flex>
          <Flex justifyBetween="space-between" alignItems="center">
            <Text variant="sub-text">Order Status</Text>
            <StatusBadge kind="order" status={order.status} />
          </Flex>
          <Flex justifyBetween="space-between" alignItems="center">
            <Text variant="sub-text">Payment Status</Text>
            <StatusBadge kind="payment" status={order.payment.status} />
          </Flex>
          {order.payment.refId ? (
            <Flex justifyBetween="space-between" alignItems="center">
              <Text variant="sub-text">Ref ID</Text>
              <Text>{order.payment.refId}</Text>
            </Flex>
          ) : null}
          {order.payment.cardPan ? (
            <Flex justifyBetween="space-between" alignItems="center">
              <Text variant="sub-text">Card</Text>
              <Text>{order.payment.cardPan}</Text>
            </Flex>
          ) : null}
          {order.payment.authority ? (
            <Flex justifyBetween="space-between" alignItems="center">
              <Text variant="sub-text">Authority</Text>
              <Text>{order.payment.authority}</Text>
            </Flex>
          ) : null}
        </Flex>
      </CardContent>

      <Separator />

      <CardFooter>
        <Flex gap="md" wrap="wrap">
          <LinkButton href="/user/orders">View My Orders</LinkButton>
          <LinkButton href="/shop" variant="outline">
            Back to Shop
          </LinkButton>
        </Flex>
      </CardFooter>
    </Card>
  );
}

export default PaymentCallbackView;
