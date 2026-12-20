"use client";

import { CheckIcon, ShieldCheckIcon, SparklesIcon } from "lucide-react";

import Flex from "@/shared/ui/flex";
import Grid from "@/shared/ui/grid";
import Text from "@/shared/ui/text";
import Container from "@/shared/ui/container";
import { Badge } from "@/shared/ui/badge";
import BuyStarsForm from "../forms/buy-stars-form";
import { STAR_PRICE_IRT } from "../home.data";
import type { OrderStatus, PaymentStatus, ShopCurrency } from "@/features/shop/shop.types";

export type ActiveOrderSummary = {
  id: string;
  productTitle: string;
  amount: number;
  currency: ShopCurrency;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentUrl: string | null;
};

type BuyStarsWorkspaceProps = {
  userId?: string;
  isAuthenticated: boolean;
  isBlocked?: boolean;
  activeOrder?: ActiveOrderSummary | null;
  initialUnitPriceIrt?: number;
  initialUsdRateIrt?: number;
};

const NUMBER_FORMATTER = new Intl.NumberFormat("fa-IR");

function BuyStarsWorkspace({
  userId,
  isAuthenticated,
  isBlocked = false,
  activeOrder = null,
  initialUnitPriceIrt = STAR_PRICE_IRT,
  initialUsdRateIrt,
}: BuyStarsWorkspaceProps) {
  return (
    <Grid cols={{ base: 1, tablet: 2 }} gap="lg" alignItems="center">
      <Flex direction="col" gap="lg">
        <Badge variant="secondary">
          <SparklesIcon className="size-3.5" aria-hidden="true" />
          تحویل مستقیم بدون واسطه
        </Badge>

        <Flex direction="col" gap="md">
          <Text variant="heading" render="h2">
            همین حالا استارز تلگرام خود را شارژ کنید
          </Text>
          <Text>
            مقدار استارز و آیدی تلگرام خود را وارد کنید. قیمت به صورت لحظه‌ای بر اساس نرخ دلار
            محاسبه شده و بلافاصله پیش از پرداخت، اطلاعات حساب شما با MTProto استعلام گرفته می‌شود.
          </Text>
        </Flex>

        <Flex direction="col" gap="sm">
          <Flex alignItems="center" gap="sm">
            <CheckIcon className="text-primary size-6 shrink-0" aria-hidden="true" />
            <Text inline>
              نرخ پایه لحظه‌ای: {NUMBER_FORMATTER.format(initialUnitPriceIrt)} تومان به ازای هر
              استارز
              {initialUsdRateIrt
                ? ` (نرخ دلار: ${NUMBER_FORMATTER.format(initialUsdRateIrt)} تومان)`
                : ""}
            </Text>
          </Flex>
          <Flex alignItems="center" gap="sm">
            <ShieldCheckIcon className="text-secondary size-6 shrink-0" aria-hidden="true" />
            <Text inline>
              استعلام خودکار آیدی تلگرام با Telegram MTProto API بدون نیاز به رمز عبور
            </Text>
          </Flex>
        </Flex>
      </Flex>

      <Container className="bg-card/95 mobile:rounded-[28px] mobile:p-space-lg tablet:p-8 min-w-0 rounded-[22px] border border-white/15 p-4 shadow-[0_28px_70px_-15px_rgba(0,0,0,0.65)] backdrop-blur-xl">
        <BuyStarsForm
          userId={userId}
          isAuthenticated={isAuthenticated}
          isBlocked={isBlocked}
          activeOrder={activeOrder}
          initialUnitPriceIrt={initialUnitPriceIrt}
        />
      </Container>
    </Grid>
  );
}

export default BuyStarsWorkspace;
