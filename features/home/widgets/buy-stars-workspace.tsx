"use client";

import { CheckIcon, ShieldCheckIcon, SparklesIcon } from "lucide-react";

import Flex from "@/shared/ui/flex";
import Grid from "@/shared/ui/grid";
import Text from "@/shared/ui/text";
import { Badge } from "@/shared/ui/badge";
import BuyStarsForm from "../forms/buy-stars-form";
import { STAR_PRICE_IRT } from "../home.data";

type BuyStarsWorkspaceProps = {
  userId?: string;
  isAuthenticated: boolean;
  hasPendingOrder?: boolean;
};

const NUMBER_FORMATTER = new Intl.NumberFormat("fa-IR");

function BuyStarsWorkspace({
  userId,
  isAuthenticated,
  hasPendingOrder = false,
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
            محاسبه شده و بلافاصله پیش از پرداخت، اطلاعات حساب شما استعلام گرفته می‌شود.
          </Text>
        </Flex>

        <Flex direction="col" gap="sm">
          <Flex alignItems="center" gap="sm">
            <CheckIcon className="text-primary size-4 shrink-0" aria-hidden="true" />
            <Text variant="sub-text" inline>
              نرخ پایه لحظه‌ای: {NUMBER_FORMATTER.format(STAR_PRICE_IRT)} تومان به ازای هر استارز
            </Text>
          </Flex>
          <Flex alignItems="center" gap="sm">
            <ShieldCheckIcon className="text-secondary size-4 shrink-0" aria-hidden="true" />
            <Text variant="sub-text" inline>
              استعلام خودکار آیدی تلگرام بدون نیاز به رمز عبور
            </Text>
          </Flex>
        </Flex>
      </Flex>

      <div className="bg-card/95 p-space-lg tablet:p-8 w-full rounded-[28px] border border-white/15 shadow-[0_28px_70px_-15px_rgba(0,0,0,0.65)] backdrop-blur-xl">
        <BuyStarsForm
          userId={userId}
          isAuthenticated={isAuthenticated}
          hasPendingOrder={hasPendingOrder}
        />
      </div>
    </Grid>
  );
}

export default BuyStarsWorkspace;
