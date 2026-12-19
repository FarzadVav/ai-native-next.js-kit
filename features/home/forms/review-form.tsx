"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SendIcon, StarIcon } from "lucide-react";
import { Form, reset, useForm, Field as FormischField, type SubmitHandler } from "@formisch/react";

import Flex from "@/shared/ui/flex";
import Spacer from "@/shared/ui/spacer";
import { toast } from "@/shared/ui/toast";
import { Button } from "@/shared/ui/button";
import { Textarea } from "@/shared/ui/textarea";
import { createLogger } from "@/services/logging/logging";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/shared/ui/field";
import { SubmitReviewSchema } from "@/features/reviews/reviews.schemas";
import { submitCustomerReview } from "@/features/reviews/functions/reviews.public.function";

type ReviewFormProps = {
  currentUserId: string;
};

function ReviewForm({ currentUserId }: ReviewFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const form = useForm({
    schema: SubmitReviewSchema,
    initialInput: {
      rating: 5,
      comment: "",
    },
  });

  const handleSubmit: SubmitHandler<typeof SubmitReviewSchema> = async (output) => {
    const log = createLogger("reviews", currentUserId);
    setLoading(true);

    try {
      const result = await submitCustomerReview({
        rating: output.rating,
        comment: output.comment,
      });

      if (!result.success) {
        log.warn("Customer review submission failed", { reason: result.message });
        toast.add({
          title: "ثبت نظر ناموفق بود",
          description: result.message,
          type: "error",
        });
        return;
      }

      log.info("Customer review submitted", {
        reviewId: result.data?.id,
        rating: output.rating,
        commentLength: output.comment.length,
      });

      toast.add({
        title: "نظر شما ثبت شد",
        description: result.message,
        type: "success",
      });
      reset(form);
      router.refresh();
    } catch (error) {
      log.error("Customer review submission threw an unexpected error", error);
      toast.add({
        title: "خطا",
        description: "امکان ثبت نظر وجود نداشت. لطفاً دوباره تلاش کنید.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form of={form} onSubmit={handleSubmit}>
      <Flex direction="col" gap="md" alignItems="stretch">
        <FormischField of={form} path={["rating"]}>
          {(field) => {
            const currentRating = field.input ?? 5;
            return (
              <Field data-invalid={field.errors !== null}>
                <FieldLabel>امتیاز شما</FieldLabel>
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
              <FieldLabel htmlFor="review-comment">دیدگاه شما درباره خرید از گت استارز</FieldLabel>
              <Textarea
                id="review-comment"
                name={field.props.name}
                rows={4}
                placeholder="تجربه خود از سرعت تحویل، قیمت و پشتیبانی گت استارز را بنویسید..."
                disabled={loading}
                value={field.input ?? ""}
                aria-invalid={field.errors !== null}
                onBlur={field.props.onBlur}
                onChange={(event) => field.onChange(event.currentTarget.value)}
              />
              <FieldDescription>حداقل ۱۰ و حداکثر ۵۰۰ کاراکتر</FieldDescription>
              {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
            </Field>
          )}
        </FormischField>

        <Spacer size="sm" />

        <Flex justifyBetween="end">
          <Button type="submit" disabled={loading}>
            <SendIcon className="size-4" aria-hidden="true" />
            {loading ? "در حال ثبت..." : "ثبت نظر"}
          </Button>
        </Flex>
      </Flex>
    </Form>
  );
}

export default ReviewForm;
