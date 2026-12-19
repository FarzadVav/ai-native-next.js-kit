"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Form, useForm, Field as FormischField, type SubmitHandler } from "@formisch/react";

import Flex from "@/shared/ui/flex";
import Spacer from "@/shared/ui/spacer";
import { Input } from "@/shared/ui/input";
import { toast } from "@/shared/ui/toast";
import { Button } from "@/shared/ui/button";
import { Textarea } from "@/shared/ui/textarea";
import { createLogger } from "@/services/logging/logging";
import { Field, FieldError, FieldLabel } from "@/shared/ui/field";
import { createAdminFaq, updateAdminFaq } from "@/features/admin/functions/admin.settings.function";
import { SiteFaqFormSchema } from "../settings.schemas";
import type { SiteFaqDTO } from "../settings.types";

type SiteFaqFormProps = {
  mode: "create" | "edit";
  initialFaq?: SiteFaqDTO;
  currentUserId: string;
  onSuccess: () => void;
  onCancel: () => void;
};

function SiteFaqForm({ mode, initialFaq, currentUserId, onSuccess, onCancel }: SiteFaqFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const isEdit = mode === "edit" && Boolean(initialFaq);

  const form = useForm({
    schema: SiteFaqFormSchema,
    initialInput: {
      question: initialFaq?.question ?? "",
      answer: initialFaq?.answer ?? "",
      sortOrder: initialFaq?.sortOrder ?? 0,
    },
  });

  const handleSubmit: SubmitHandler<typeof SiteFaqFormSchema> = async (output) => {
    const log = createLogger("settings", currentUserId);
    setLoading(true);

    try {
      const result =
        isEdit && initialFaq
          ? await updateAdminFaq({
              id: initialFaq.id,
              question: output.question,
              answer: output.answer,
              sortOrder: output.sortOrder,
            })
          : await createAdminFaq({
              question: output.question,
              answer: output.answer,
              sortOrder: output.sortOrder,
            });

      if (!result.success) {
        log.warn("Admin FAQ form failed", { mode, reason: result.message });
        toast.add({
          title: "عملیات ناموفق بود",
          description: result.message,
          type: "error",
        });
        return;
      }

      toast.add({
        title: isEdit ? "سوال ویرایش شد" : "سوال اضافه شد",
        description: result.message,
        type: "success",
      });
      onSuccess();
      router.refresh();
    } catch (error) {
      log.error("Admin FAQ form threw an unexpected error", error, { mode });
      toast.add({
        title: "خطا",
        description: "امکان ذخیره سوال متداول وجود نداشت.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form of={form} onSubmit={handleSubmit}>
      <Flex direction="col" gap="md" alignItems="stretch">
        <FormischField of={form} path={["question"]}>
          {(field) => (
            <Field data-invalid={field.errors !== null}>
              <FieldLabel htmlFor="faq-question">متن سوال</FieldLabel>
              <Input
                id="faq-question"
                disabled={loading}
                value={field.input ?? ""}
                aria-invalid={field.errors !== null}
                {...field.props}
              />
              {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
            </Field>
          )}
        </FormischField>

        <FormischField of={form} path={["answer"]}>
          {(field) => (
            <Field data-invalid={field.errors !== null}>
              <FieldLabel htmlFor="faq-answer">پاسخ</FieldLabel>
              <Textarea
                id="faq-answer"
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

        <FormischField of={form} path={["sortOrder"]}>
          {(field) => (
            <Field data-invalid={field.errors !== null}>
              <FieldLabel htmlFor="faq-order">ترتیب نمایش</FieldLabel>
              <Input
                id="faq-order"
                type="number"
                min={0}
                max={9999}
                disabled={loading}
                value={field.input ?? 0}
                aria-invalid={field.errors !== null}
                name={field.props.name}
                onBlur={field.props.onBlur}
                onChange={(event) => {
                  const parsed = Number.parseInt(event.currentTarget.value, 10);
                  field.onChange(Number.isNaN(parsed) ? 0 : parsed);
                }}
              />
              {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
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
          {loading ? "در حال ذخیره..." : isEdit ? "ذخیره تغییرات" : "افزودن سوال"}
        </Button>
      </Flex>
    </Form>
  );
}

export default SiteFaqForm;
