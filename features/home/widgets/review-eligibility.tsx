import { InfoIcon, MessageSquarePlusIcon, SparklesIcon } from "lucide-react";

import Flex from "@/shared/ui/flex";
import LinkButton from "@/shared/ui/link-button";
import LoginButton from "@/features/user/widgets/login-button";
import { Alert, AlertDescription, AlertTitle } from "@/shared/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card";
import { getSession } from "@/features/user/functions/user.session.function";
import { getUserOrders } from "@/features/shop/functions/shop.get-user-orders.function";
import ReviewForm from "../forms/review-form";

async function ReviewEligibility() {
  const sessionResult = await getSession();
  const currentUser = sessionResult.success ? sessionResult.data : null;

  if (!currentUser) {
    return (
      <Alert variant="info">
        <InfoIcon className="size-5 shrink-0" aria-hidden="true" />
        <Flex direction="col" gap="sm">
          <AlertTitle>برای ثبت نظر باید استارز بخرید</AlertTitle>
          <AlertDescription>
            تنها مشتریانی که خرید موفق استارز در گت استارز ثبت کرده‌اند امکان ارسال نظر دارند. اگر
            قبلاً خرید کرده‌اید وارد حساب کاربری خود شوید.
          </AlertDescription>
          <Flex gap="sm" wrap="wrap">
            <LinkButton href="/#buy-stars" size="sm">
              <SparklesIcon className="size-3.5" aria-hidden="true" />
              خرید استارز
            </LinkButton>
            <LoginButton variant="outline" size="sm">
              ورود به حساب
            </LoginButton>
          </Flex>
        </Flex>
      </Alert>
    );
  }

  const ordersResult = await getUserOrders();
  const orders = ordersResult.success ? (ordersResult.data ?? []) : [];
  const hasPurchasedStars = orders.some(
    (order) =>
      order.status === "paid" || order.status === "finished" || order.payment.status === "paid",
  );

  if (!hasPurchasedStars) {
    return (
      <Alert variant="info">
        <InfoIcon className="size-5 shrink-0" aria-hidden="true" />
        <Flex direction="col" gap="sm">
          <AlertTitle>برای ثبت نظر باید استارز بخرید</AlertTitle>
          <AlertDescription>
            هنوز خرید تکمیل‌شده‌ای در حساب شما ثبت نشده است. پس از اولین خرید موفق، فرم ثبت نظر برای
            شما فعال می‌شود.
          </AlertDescription>
          <LinkButton href="/#buy-stars" size="sm">
            <SparklesIcon className="size-3.5" aria-hidden="true" />
            خرید استارز
          </LinkButton>
        </Flex>
      </Alert>
    );
  }

  return (
    <Card className="border-primary/30">
      <CardHeader>
        <Flex alignItems="center" gap="sm">
          <MessageSquarePlusIcon className="text-primary size-5 shrink-0" aria-hidden="true" />
          <CardTitle>ثبت نظر خریدار</CardTitle>
        </Flex>
        <CardDescription>
          به عنوان خریدار تاییدشده، می‌توانید تجربه خود را با دیگر کاربران به اشتراک بگذارید.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ReviewForm currentUserId={currentUser.id} />
      </CardContent>
    </Card>
  );
}

export default ReviewEligibility;
