"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { StarIcon } from "lucide-react";
import { Form, useForm, Field as FormischField, type SubmitHandler } from "@formisch/react";

import Flex from "@/shared/ui/flex";
import Spacer from "@/shared/ui/spacer";
import { Input } from "@/shared/ui/input";
import { toast } from "@/shared/ui/toast";
import { Button } from "@/shared/ui/button";
import { Textarea } from "@/shared/ui/textarea";
import { createLogger } from "@/services/logging/logging";
import { Field, FieldError, FieldLabel } from "@/shared/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";
import { updateAdminReview } from "@/features/admin/functions/admin.reviews.function";
import { AdminReviewFormSchema } from "../reviews.schemas";
import type { ReviewDTO } from "../reviews.types";

const APPROVAL_ITEMS = {
  approved: "تاییدشده",
  pending: "در انتظار تایید",
} as const;

const FEATURED_ITEMS = {
  yes: "بله (نمایش در صفحه اصلی)",
  no: "خیر",
} as const;

type AdminReviewFormProps = {
  review: ReviewDTO;
  currentUserId: string;
  onSuccess: () => void;
  onCancel: () => void;
};

function AdminReviewForm({ review, currentUserId, onSuccess, onCancel }: AdminReviewFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const form = useForm({
    schema: AdminReviewFormSchema,
    initialInput: {
      authorName: review.authorName,
      rating: review.rating,
      comment: review.comment,
      isApproved: review.isApproved,
      isFeatured: review.isFeatured,
    },
  });

  const handleSubmit: SubmitHandler<typeof AdminReviewFormSchema> = async (output) => {
    const log = createLogger("reviews", currentUserId);
    setLoading(true);

    try {
      const result = await updateAdminReview({
        id: review.id,
        authorName: output.authorName,
        rating: output.rating,
        comment: output.comment,
        isApproved: output.isApproved,
        isFeatured: output.isApproved ? output.isFeatured : false,
      });

      if (!result.success) {
        log.warn("Admin review edit failed", { reviewId: review.id, reason: result.message });
        toast.add({
          title: "ویرایش نظر ناموفق بود",
          description: result.message,
          type: "error",
        });
        return;
      }

      toast.add({
        title: "نظر به‌روزرسانی شد",
        description: result.message,
        type: "success",
      });
      onSuccess();
      router.refresh();
    } catch (error) {
      log.error("Admin review edit threw an unexpected error", error, { reviewId: review.id });
      toast.add({
        title: "خطا",
        description: "امکان ویرایش نظر وجود نداشت.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form of={form} onSubmit={handleSubmit}>
      <Flex direction="col" gap="md" alignItems="stretch">
        <FormischField of={form} path={["authorName"]}>
          {(field) => (
            <Field data-invalid={field.errors !== null}>
              <FieldLabel htmlFor="review-author">نام نمایشی</FieldLabel>
              <Input
                id="review-author"
                disabled={loading}
                value={field.input ?? ""}
                aria-invalid={field.errors !== null}
                {...field.props}
              />
              {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
            </Field>
          )}
        </FormischField>

        <FormischField of={form} path={["rating"]}>
          {(field) => {
            const currentRating = field.input ?? 5;
            return (
              <Field data-invalid={field.errors !== null}>
                <FieldLabel>امتیاز</FieldLabel>
                <Flex alignItems="center" gap="sm">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <Button
                      key={value}
                      type="button"
                      size="icon-sm"
                      variant={value <= currentRating ? "secondary" : "outline"}
                      disabled={loading}
                      aria-label={`امتیاز ${value} از ۵`}
                      onClick={() => field.onChange(value)}
                    >
                      <StarIcon className="size-4" aria-hidden="true" />
                    </Button>
                  ))}
                </Flex>
                {field.errors && (
                  <FieldError errors={field.errors.map((message) => ({ message }))} />
                )}
              </Field>
            );
          }}
        </FormischField>

        <FormischField of={form} path={["comment"]}>
          {(field) => (
            <Field data-invalid={field.errors !== null}>
              <FieldLabel htmlFor="review-comment">متن نظر</FieldLabel>
              <Textarea
                id="review-comment"
                rows={4}
                disabled={loading}
                value={field.input ?? ""}
                aria-invalid={field.errors !== null}
                name={field.props.name}
                onBlur={field.props.onBlur}
                onChange={(event) => field.onChange(event.currentTarget.value)}
              />
              {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
            </Field>
          )}
        </FormischField>

        <FormischField of={form} path={["isApproved"]}>
          {(field) => (
            <Field>
              <FieldLabel htmlFor="review-approved">وضعیت تایید</FieldLabel>
              <Select
                items={APPROVAL_ITEMS}
                value={field.input ? "approved" : "pending"}
                disabled={loading}
                onValueChange={(value) => {
                  if (value === "approved" || value === "pending") {
                    field.onChange(value === "approved");
                  }
                }}
              >
                <SelectTrigger id="review-approved" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="approved">تاییدشده</SelectItem>
                  <SelectItem value="pending">در انتظار تایید</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          )}
        </FormischField>

        <FormischField of={form} path={["isFeatured"]}>
          {(field) => (
            <Field>
              <FieldLabel htmlFor="review-featured">نمایش در بخش برگزیده صفحه اصلی</FieldLabel>
              <Select
                items={FEATURED_ITEMS}
                value={field.input ? "yes" : "no"}
                disabled={loading}
                onValueChange={(value) => {
                  if (value === "yes" || value === "no") {
                    field.onChange(value === "yes");
                  }
                }}
              >
                <SelectTrigger id="review-featured" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="yes">بله (نمایش در صفحه اصلی)</SelectItem>
                  <SelectItem value="no">خیر</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          )}
        </FormischField>
      </Flex>

      <Spacer />

      <Flex alignItems="center" justifyBetween="end" wrap="wrap" gap="sm">
        <Button type="button" variant="outline" disabled={loading} onClick={onCancel}>
          انصراف
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? "در حال ذخیره..." : "ذخیره تغییرات"}
        </Button>
      </Flex>
    </Form>
  );
}

export default AdminReviewForm;
