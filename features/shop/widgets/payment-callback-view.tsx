import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import StatusBadge from "./status-badge";
import LinkButton from "@/shared/ui/link-button";
import { Separator } from "@/shared/ui/separator";
import { formatIrtPrice, formatShopPrice } from "../shop.helpers";
import { Card, CardContent, CardFooter, CardHeader } from "@/shared/ui/card";
import { verifyPaymentCallback } from "../functions/shop.verify-callback.function";

type PaymentCallbackViewProps = {
  authority: string | null;
  status: string | null;
};

const NUMBER_FORMATTER = new Intl.NumberFormat("fa-IR");

async function PaymentCallbackView({ authority, status }: PaymentCallbackViewProps) {
  const result = await verifyPaymentCallback({ authority, status });

  if (!result.success || !result.data) {
    return (
      <Card className="w-full">
        <CardHeader>
          <Text variant="heading" render="h1">
            خطا در بررسی نتیجه پرداخت
          </Text>
          <Text variant="sub-text">{result.message}</Text>
        </CardHeader>
        <CardFooter>
          <Flex gap="md" wrap="wrap">
            <LinkButton href="/#buy-stars">بازگشت به خرید استارز</LinkButton>
            <LinkButton href="/user/orders" variant="outline">
              سفارش‌های من
            </LinkButton>
          </Flex>
        </CardFooter>
      </Card>
    );
  }

  const { order, outcome, message } = result.data;
  const heading =
    outcome === "paid"
      ? "پرداخت با موفقیت انجام شد"
      : outcome === "already_paid"
        ? "پرداخت قبلاً تایید شده است"
        : outcome === "cancelled"
          ? "پرداخت لغو شد"
          : "پرداخت ناموفق بود";

  const description =
    outcome === "paid"
      ? "سفارش شما با موفقیت ثبت و در صف انجام قرار گرفت. استارز در کوتاه‌ترین زمان به حساب تلگرام مقصد واریز می‌شود."
      : outcome === "already_paid"
        ? "این تراکنش پیش‌تر تایید شده و سفارش شما در سیستم ثبت شده است."
        : outcome === "cancelled"
          ? "فرآیند پرداخت پیش از تکمیل در درگاه بانکی لغو شد."
          : message;

  const formattedAmount =
    order.currency === "IRT"
      ? formatIrtPrice(order.amount)
      : formatShopPrice(order.amount, order.currency);

  return (
    <Card className="w-full">
      <CardHeader>
        <Text variant="heading" render="h1">
          {heading}
        </Text>
        <Text variant="sub-text">{description}</Text>
      </CardHeader>

      <Separator />

      <CardContent>
        <Flex direction="col" gap="sm" alignItems="stretch">
          <Flex justifyBetween="space-between" alignItems="center" wrap="wrap" gap="sm">
            <Text variant="sub-text">شناسه سفارش</Text>
            <Text>
              <span dir="ltr">{order.id.slice(0, 8)}</span>
            </Text>
          </Flex>
          <Flex justifyBetween="space-between" alignItems="center" wrap="wrap" gap="sm">
            <Text variant="sub-text">شرح سفارش</Text>
            <Text>{order.productTitle}</Text>
          </Flex>
          {order.starsAmount ? (
            <Flex justifyBetween="space-between" alignItems="center" wrap="wrap" gap="sm">
              <Text variant="sub-text">مقدار استارز</Text>
              <Text>{NUMBER_FORMATTER.format(order.starsAmount)} استارز</Text>
            </Flex>
          ) : null}
          {order.telegramUsername ? (
            <Flex justifyBetween="space-between" alignItems="center" wrap="wrap" gap="sm">
              <Text variant="sub-text">حساب تلگرام مقصد</Text>
              <Text>
                <span className="break-all">
                  {order.telegramDisplayName ? `${order.telegramDisplayName} (` : ""}
                  <span dir="ltr">{order.telegramUsername}</span>
                  {order.telegramDisplayName ? ")" : ""}
                </span>
              </Text>
            </Flex>
          ) : null}
          <Flex justifyBetween="space-between" alignItems="center" wrap="wrap" gap="sm">
            <Text variant="sub-text">مبلغ</Text>
            <Text>{formattedAmount}</Text>
          </Flex>
          <Flex justifyBetween="space-between" alignItems="center" wrap="wrap" gap="sm">
            <Text variant="sub-text">وضعیت سفارش</Text>
            <StatusBadge kind="order" status={order.status} />
          </Flex>
          <Flex justifyBetween="space-between" alignItems="center" wrap="wrap" gap="sm">
            <Text variant="sub-text">وضعیت پرداخت</Text>
            <StatusBadge kind="payment" status={order.payment.status} />
          </Flex>
          {order.payment.refId ? (
            <Flex justifyBetween="space-between" alignItems="center" wrap="wrap" gap="sm">
              <Text variant="sub-text">کد پیگیری</Text>
              <Text>
                <span dir="ltr" className="break-all">
                  {order.payment.refId}
                </span>
              </Text>
            </Flex>
          ) : null}
          {order.payment.cardPan ? (
            <Flex justifyBetween="space-between" alignItems="center" wrap="wrap" gap="sm">
              <Text variant="sub-text">شماره کارت</Text>
              <Text>
                <span dir="ltr" className="break-all">
                  {order.payment.cardPan}
                </span>
              </Text>
            </Flex>
          ) : null}
          {order.payment.authority ? (
            <Flex justifyBetween="space-between" alignItems="center" wrap="wrap" gap="sm">
              <Text variant="sub-text">شناسه تراکنش</Text>
              <Text>
                <span dir="ltr" className="break-all">
                  {order.payment.authority}
                </span>
              </Text>
            </Flex>
          ) : null}
        </Flex>
      </CardContent>

      <Separator />

      <CardFooter>
        <Flex gap="md" wrap="wrap">
          <LinkButton href="/user/orders">مشاهده سفارش‌های من</LinkButton>
          <LinkButton
            href={outcome === "failed" || outcome === "cancelled" ? "/#buy-stars" : "/"}
            variant="outline"
          >
            {outcome === "failed" || outcome === "cancelled"
              ? "تلاش مجدد برای خرید"
              : "بازگشت به صفحه اصلی"}
          </LinkButton>
        </Flex>
      </CardFooter>
    </Card>
  );
}

export default PaymentCallbackView;
