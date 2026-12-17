"use client";

import { useState } from "react";
import { CheckIcon, ShieldCheckIcon, SparklesIcon, TrendingUpIcon } from "lucide-react";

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
  const [previewStars, setPreviewStars] = useState(250);
  const [previewUsername, setPreviewUsername] = useState("");

  const displayHandle = previewUsername.trim()
    ? previewUsername.trim().startsWith("@")
      ? previewUsername.trim()
      : `@${previewUsername.trim()}`
    : "@telegram_user";

  const safeStars = Number.isFinite(previewStars) && previewStars > 0 ? previewStars : 0;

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

        <div className="bg-background/75 p-space-lg w-full rounded-[24px] border border-white/15 shadow-2xl backdrop-blur-xl">
          <Flex direction="col" gap="md">
            <Flex alignItems="center" justifyBetween="space-between" wrap="wrap">
              <Flex alignItems="center" gap="sm">
                <span className="bg-secondary/20 text-secondary flex size-10 items-center justify-center rounded-2xl">
                  <SparklesIcon className="fill-secondary/80 size-5" aria-hidden="true" />
                </span>
                <Flex direction="col" gap="none">
                  <Text variant="sub-text">پیش‌نمایش زنده سفارش</Text>
                  <Text variant="title" dir="ltr">
                    {displayHandle}
                  </Text>
                </Flex>
              </Flex>
              <Badge variant="outline">
                <TrendingUpIcon className="text-primary size-3.5" aria-hidden="true" />
                {NUMBER_FORMATTER.format(safeStars)} استارز
              </Badge>
            </Flex>

            <div className="pt-space-md border-t border-white/10">
              <Grid cols={{ base: 1, mobile: 2 }} gap="sm">
                <Flex alignItems="center" gap="sm">
                  <CheckIcon className="text-primary size-4 shrink-0" aria-hidden="true" />
                  <Text variant="sub-text" inline>
                    نرخ پایه: {NUMBER_FORMATTER.format(STAR_PRICE_IRT)} تومان / استارز
                  </Text>
                </Flex>
                <Flex alignItems="center" gap="sm">
                  <ShieldCheckIcon className="text-secondary size-4 shrink-0" aria-hidden="true" />
                  <Text variant="sub-text" inline>
                    استعلام خودکار با MTProto API
                  </Text>
                </Flex>
              </Grid>
            </div>
          </Flex>
        </div>
      </Flex>

      <div className="bg-card/95 p-space-lg tablet:p-8 w-full rounded-[28px] border border-white/15 shadow-[0_28px_70px_-15px_rgba(0,0,0,0.65)] backdrop-blur-xl">
        <BuyStarsForm
          userId={userId}
          isAuthenticated={isAuthenticated}
          hasPendingOrder={hasPendingOrder}
          onPreviewChange={(stars, username) => {
            setPreviewStars(stars);
            setPreviewUsername(username);
          }}
        />
      </div>
    </Grid>
  );
}

export default BuyStarsWorkspace;
