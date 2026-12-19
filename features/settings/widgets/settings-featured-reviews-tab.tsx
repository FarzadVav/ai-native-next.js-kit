"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PlusIcon, StarIcon, XIcon } from "lucide-react";

import Flex from "@/shared/ui/flex";
import Text from "@/shared/ui/text";
import { Card } from "@/shared/ui/card";
import { Badge } from "@/shared/ui/badge";
import { toast } from "@/shared/ui/toast";
import { Button } from "@/shared/ui/button";
import { createLogger } from "@/services/logging/logging";
import { REVIEW_STATUS_META } from "@/features/reviews/reviews.helpers";
import { setAdminReviewFeatured } from "@/features/admin/functions/admin.reviews.function";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/table";
import type { ReviewDTO } from "@/features/reviews/reviews.types";

type SettingsFeaturedReviewsTabProps = {
  reviews: ReviewDTO[];
  currentUserId: string;
};

function SettingsFeaturedReviewsTab({ reviews, currentUserId }: SettingsFeaturedReviewsTabProps) {
  const router = useRouter();
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const featuredReviews = reviews.filter((item) => item.isApproved && item.isFeatured);
  const availableReviews = reviews.filter((item) => !(item.isApproved && item.isFeatured));

  const handleSetFeatured = async (review: ReviewDTO, nextFeatured: boolean) => {
    const log = createLogger("reviews", currentUserId);
    setLoadingId(review.id);

    try {
      const result = await setAdminReviewFeatured(review.id, nextFeatured);
      if (!result.success) {
        log.warn("Toggle featured review failed", {
          reviewId: review.id,
          nextFeatured,
          reason: result.message,
        });
        toast.add({
          title: "عملیات ناموفق بود",
          description: result.message,
          type: "error",
        });
        return;
      }

      toast.add({
        title: nextFeatured ? "به برگزیده‌ها اضافه شد" : "از برگزیده‌ها حذف شد",
        description: result.message,
        type: "success",
      });
      router.refresh();
    } catch (error) {
      log.error("Toggle featured review threw an unexpected error", error, {
        reviewId: review.id,
        nextFeatured,
      });
      toast.add({
        title: "خطا",
        description: "امکان تغییر وضعیت نمایش نظر وجود نداشت.",
        type: "error",
      });
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <Flex direction="col" gap="lg" alignItems="stretch">
      <Flex direction="col" gap="md" alignItems="stretch">
        <Flex direction="col" gap="sm">
          <Text variant="title">نظرات برگزیده فعلی</Text>
          <Text variant="sub-text">
            {featuredReviews.length} نظر در اسلایدر نظرات صفحه اصلی نمایش داده می‌شوند
          </Text>
        </Flex>

        <Card className="w-full py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>نویسنده</TableHead>
                <TableHead>امتیاز</TableHead>
                <TableHead>متن نظر</TableHead>
                <TableHead className="text-end">عملیات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {featuredReviews.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-muted-foreground py-8 text-center">
                    هنوز نظر برگزیده‌ای انتخاب نشده است.
                  </TableCell>
                </TableRow>
              ) : (
                featuredReviews.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">
                      <Flex direction="col" gap="none">
                        <Text>{item.authorName}</Text>
                        <Text variant="sub-text" dir="ltr">
                          {item.telegramHandle ?? "خریدار تاییدشده"}
                        </Text>
                      </Flex>
                    </TableCell>
                    <TableCell>
                      <Flex alignItems="center" gap="none">
                        {Array.from({ length: item.rating }).map((_, idx) => (
                          <StarIcon
                            key={idx}
                            className="text-secondary fill-secondary size-3.5"
                            aria-hidden="true"
                          />
                        ))}
                      </Flex>
                    </TableCell>
                    <TableCell className="max-w-md min-w-48 whitespace-normal">
                      <Text variant="sub-text">{item.comment}</Text>
                    </TableCell>
                    <TableCell className="text-end">
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        disabled={loadingId !== null}
                        onClick={() => handleSetFeatured(item, false)}
                      >
                        <XIcon className="size-3.5" aria-hidden="true" />
                        حذف از برگزیده‌ها
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Card>
      </Flex>

      <Flex direction="col" gap="md" alignItems="stretch">
        <Flex direction="col" gap="sm">
          <Text variant="title">سایر نظرات مشتریان</Text>
          <Text variant="sub-text">
            با افزودن یک نظر تاییدنشده به برگزیده‌ها، آن نظر به‌صورت خودکار تایید نیز می‌شود.
          </Text>
        </Flex>

        <Card className="w-full py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>نویسنده</TableHead>
                <TableHead>امتیاز</TableHead>
                <TableHead>متن نظر</TableHead>
                <TableHead>وضعیت</TableHead>
                <TableHead className="text-end">عملیات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {availableReviews.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-muted-foreground py-8 text-center">
                    نظر دیگری برای افزودن به لیست برگزیده‌ها وجود ندارد.
                  </TableCell>
                </TableRow>
              ) : (
                availableReviews.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">
                      <Flex direction="col" gap="none">
                        <Text>{item.authorName}</Text>
                        <Text variant="sub-text" dir="ltr">
                          {item.telegramHandle ?? "خریدار تاییدشده"}
                        </Text>
                      </Flex>
                    </TableCell>
                    <TableCell>
                      <Flex alignItems="center" gap="none">
                        {Array.from({ length: item.rating }).map((_, idx) => (
                          <StarIcon
                            key={idx}
                            className="text-secondary fill-secondary size-3.5"
                            aria-hidden="true"
                          />
                        ))}
                      </Flex>
                    </TableCell>
                    <TableCell className="max-w-md min-w-48 whitespace-normal">
                      <Text variant="sub-text">{item.comment}</Text>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={
                          item.isApproved
                            ? REVIEW_STATUS_META.approved.badgeClassName
                            : REVIEW_STATUS_META.pending.badgeClassName
                        }
                      >
                        {item.isApproved
                          ? REVIEW_STATUS_META.approved.label
                          : REVIEW_STATUS_META.pending.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-end">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={loadingId !== null}
                        onClick={() => handleSetFeatured(item, true)}
                      >
                        <PlusIcon className="size-3.5" aria-hidden="true" />
                        افزودن به برگزیده‌ها
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Card>
      </Flex>
    </Flex>
  );
}

export default SettingsFeaturedReviewsTab;
