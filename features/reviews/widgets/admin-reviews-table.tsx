"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckIcon, StarIcon, XIcon } from "lucide-react";

import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import { Card } from "@/shared/ui/card";
import { Badge } from "@/shared/ui/badge";
import { toast } from "@/shared/ui/toast";
import { Button } from "@/shared/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import ConfirmDialog from "@/features/admin/widgets/confirm-dialog";
import { createLogger } from "@/services/logging/logging";
import {
  deleteAdminReview,
  setAdminReviewApproved,
} from "@/features/admin/functions/admin.reviews.function";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/table";
import { REVIEW_STATUS_META } from "../reviews.helpers";
import type { ReviewDTO } from "../reviews.types";
import AdminReviewForm from "../forms/admin-review-form";

const DATE_FORMATTER = new Intl.DateTimeFormat("fa-IR", {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

type AdminReviewsTableProps = {
  reviews: ReviewDTO[];
  currentUserId: string;
};

function AdminReviewsTable({ reviews, currentUserId }: AdminReviewsTableProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [editingReview, setEditingReview] = useState<ReviewDTO | null>(null);
  const [reviewToDelete, setReviewToDelete] = useState<ReviewDTO | null>(null);

  const handleToggleApproved = async (review: ReviewDTO) => {
    const log = createLogger("reviews", currentUserId);
    setLoading(true);

    try {
      const result = await setAdminReviewApproved(review.id, !review.isApproved);
      if (!result.success) {
        log.warn("Toggle review approved failed", { reviewId: review.id, reason: result.message });
        toast.add({
          title: "عملیات ناموفق بود",
          description: result.message,
          type: "error",
        });
        return;
      }

      toast.add({
        title: "وضعیت نظر به‌روزرسانی شد",
        description: result.message,
        type: "success",
      });
      router.refresh();
    } catch (error) {
      log.error("Toggle review approved threw an unexpected error", error, { reviewId: review.id });
      toast.add({
        title: "خطا",
        description: "امکان تغییر وضعیت تایید نظر وجود نداشت.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!reviewToDelete) {
      return;
    }

    const log = createLogger("reviews", currentUserId);
    setLoading(true);

    try {
      const result = await deleteAdminReview(reviewToDelete.id);
      if (!result.success) {
        toast.add({
          title: "حذف نظر ناموفق بود",
          description: result.message,
          type: "error",
        });
        return;
      }

      toast.add({
        title: "نظر حذف شد",
        description: result.message,
        type: "success",
      });
      setReviewToDelete(null);
      router.refresh();
    } catch (error) {
      log.error("Delete review threw an unexpected error", error, { reviewId: reviewToDelete.id });
      toast.add({
        title: "خطا",
        description: "امکان حذف نظر وجود نداشت.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Flex direction="col" gap="md" alignItems="stretch">
      <Flex direction="col" gap="sm">
        <Text variant="title">نظرات مشتریان</Text>
        <Text variant="sub-text">{reviews.length} نظر ثبت‌شده</Text>
      </Flex>

      <Card className="w-full py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>مشتری</TableHead>
              <TableHead>امتیاز</TableHead>
              <TableHead>متن نظر</TableHead>
              <TableHead>وضعیت</TableHead>
              <TableHead>تاریخ</TableHead>
              <TableHead className="text-end">عملیات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {reviews.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-muted-foreground py-8 text-center">
                  هنوز نظری ثبت نشده است.
                </TableCell>
              </TableRow>
            ) : (
              reviews.map((review) => (
                <TableRow key={review.id}>
                  <TableCell className="font-medium">
                    <Flex direction="col" gap="none">
                      <Text>{review.authorName}</Text>
                      <Text variant="sub-text" dir="ltr">
                        {review.telegramHandle ?? "خریدار تاییدشده"}
                      </Text>
                    </Flex>
                  </TableCell>
                  <TableCell>
                    <Flex alignItems="center" gap="none">
                      {Array.from({ length: review.rating }).map((_, idx) => (
                        <StarIcon
                          key={idx}
                          className="text-secondary fill-secondary size-3.5"
                          aria-hidden="true"
                        />
                      ))}
                    </Flex>
                  </TableCell>
                  <TableCell className="max-w-xs min-w-48 whitespace-normal">
                    <Text variant="sub-text">{review.comment}</Text>
                  </TableCell>
                  <TableCell>
                    <Flex alignItems="center" gap="sm" wrap="wrap">
                      <Badge
                        variant="outline"
                        className={
                          review.isApproved
                            ? REVIEW_STATUS_META.approved.badgeClassName
                            : REVIEW_STATUS_META.pending.badgeClassName
                        }
                      >
                        {review.isApproved
                          ? REVIEW_STATUS_META.approved.label
                          : REVIEW_STATUS_META.pending.label}
                      </Badge>
                      {review.isApproved && review.isFeatured ? (
                        <Badge
                          variant="outline"
                          className={REVIEW_STATUS_META.featured.badgeClassName}
                        >
                          {REVIEW_STATUS_META.featured.label}
                        </Badge>
                      ) : null}
                    </Flex>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {DATE_FORMATTER.format(new Date(review.createdAt))}
                  </TableCell>
                  <TableCell className="text-end">
                    <Flex justifyBetween="end" alignItems="center" gap="sm" wrap="wrap">
                      <Button
                        type="button"
                        variant={review.isApproved ? "ghost" : "secondary"}
                        size="sm"
                        disabled={loading}
                        onClick={() => handleToggleApproved(review)}
                      >
                        {review.isApproved ? (
                          <>
                            <XIcon className="size-3.5" aria-hidden="true" />
                            لغو تایید
                          </>
                        ) : (
                          <>
                            <CheckIcon className="size-3.5" aria-hidden="true" />
                            تایید
                          </>
                        )}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={loading}
                        onClick={() => setEditingReview(review)}
                      >
                        ویرایش
                      </Button>
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        disabled={loading}
                        onClick={() => setReviewToDelete(review)}
                      >
                        حذف
                      </Button>
                    </Flex>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      <Dialog
        open={editingReview !== null}
        onOpenChange={(open) => {
          if (!open) {
            setEditingReview(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-lg">
          {editingReview ? (
            <>
              <DialogHeader>
                <DialogTitle>ویرایش نظر</DialogTitle>
                <DialogDescription>
                  ویرایش متن، امتیاز و وضعیت نمایش نظر «{editingReview.authorName}»
                </DialogDescription>
              </DialogHeader>
              <AdminReviewForm
                key={editingReview.id}
                review={editingReview}
                currentUserId={currentUserId}
                onSuccess={() => setEditingReview(null)}
                onCancel={() => setEditingReview(null)}
              />
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={reviewToDelete !== null}
        onOpenChange={(open) => {
          if (!open) {
            setReviewToDelete(null);
          }
        }}
        title="نظر حذف شود؟"
        description={
          reviewToDelete
            ? `آیا از حذف نظر «${reviewToDelete.authorName}» مطمئن هستید؟ این عملیات قابل بازگشت نیست.`
            : ""
        }
        confirmLabel="حذف"
        pendingLabel="در حال حذف..."
        confirmVariant="destructive"
        loading={loading}
        onConfirm={handleConfirmDelete}
      />
    </Flex>
  );
}

export default AdminReviewsTable;
