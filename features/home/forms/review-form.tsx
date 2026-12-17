"use client";

import { useState } from "react";
import { SendIcon } from "lucide-react";
import { Form, reset, useForm, Field as FormischField, type SubmitHandler } from "@formisch/react";

import Flex from "@/shared/ui/flex";
import Spacer from "@/shared/ui/spacer";
import { toast } from "@/shared/ui/toast";
import { Button } from "@/shared/ui/button";
import { Textarea } from "@/shared/ui/textarea";
import { createLogger } from "@/services/logging/logging";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/shared/ui/field";
import { ReviewFormSchema } from "../home.schemas";

type ReviewFormProps = {
  currentUserId: string;
};

function ReviewForm({ currentUserId }: ReviewFormProps) {
  const [loading, setLoading] = useState(false);

  const form = useForm({
    schema: ReviewFormSchema,
    initialInput: {
      comment: "",
    },
  });

  const handleSubmit: SubmitHandler<typeof ReviewFormSchema> = async (output) => {
    const log = createLogger("shop", currentUserId);
    setLoading(true);

    try {
      log.info("Customer review submitted", {
        commentLength: output.comment.length,
      });

      toast.add({
        title: "نظر شما ثبت شد",
        description: "سپاسگزاریم! دیدگاه شما پس از تایید مدیریت در سایت نمایش داده می‌شود.",
        type: "success",
      });
      reset(form);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form of={form} onSubmit={handleSubmit}>
      <Flex direction="col" gap="md">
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
