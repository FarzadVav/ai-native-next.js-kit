"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Form, useForm, Field as FormischField, type SubmitHandler } from "@formisch/react";

import Flex from "@/shared/ui/flex";
import Spacer from "@/shared/ui/spacer";
import { toast } from "@/shared/ui/toast";
import { Button } from "@/shared/ui/button";
import { Textarea } from "@/shared/ui/textarea";
import { createLogger } from "@/services/logging/logging";
import { Field, FieldError, FieldLabel } from "@/shared/ui/field";
import { AnswerSupportTicketFormSchema } from "../support.schemas";
import { answerSupportTicket } from "@/features/admin/functions/admin.answer-ticket.function";
import type { AdminSupportTicketDTO } from "../support.types";

type AdminAnswerTicketFormProps = {
  ticket: AdminSupportTicketDTO;
  currentUserId: string;
  onSuccess: () => void;
  onCancel: () => void;
};

function AdminAnswerTicketForm({
  ticket,
  currentUserId,
  onSuccess,
  onCancel,
}: AdminAnswerTicketFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const hasExistingAnswer = Boolean(ticket.adminAnswer);

  const form = useForm({
    schema: AnswerSupportTicketFormSchema,
    initialInput: {
      answer: ticket.adminAnswer ?? "",
    },
  });

  const handleSubmit: SubmitHandler<typeof AnswerSupportTicketFormSchema> = async (output) => {
    const log = createLogger("support", currentUserId);
    setLoading(true);

    try {
      const result = await answerSupportTicket({
        ticketId: ticket.id,
        answer: output.answer,
      });

      if (!result.success) {
        log.warn("Admin answer ticket form submission failed", {
          ticketId: ticket.id,
          reason: result.message,
        });
        toast.add({
          title: "امکان ارسال پاسخ وجود نداشت",
          description: result.message,
          type: "error",
        });
        return;
      }

      log.info("Admin answer ticket form submission succeeded", { ticketId: ticket.id });
      toast.add({
        title: hasExistingAnswer ? "پاسخ به‌روزرسانی شد" : "پاسخ ارسال شد",
        description: result.message,
        type: "success",
      });

      onSuccess();
      router.refresh();
    } catch (error) {
      log.error("Admin answer ticket form threw an unexpected error", error, {
        ticketId: ticket.id,
      });
      toast.add({
        title: "خطا",
        description: "امکان ارسال پاسخ وجود نداشت. لطفاً دوباره تلاش کنید.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form of={form} onSubmit={handleSubmit}>
      <Flex direction="col" gap="md">
        <FormischField of={form} path={["answer"]}>
          {(field) => (
            <Field data-invalid={field.errors !== null}>
              <FieldLabel htmlFor="answer">پاسخ مدیر</FieldLabel>
              <Textarea
                id="answer"
                rows={4}
                placeholder="پاسخ خود را برای کاربر بنویسید..."
                disabled={loading}
                value={field.input ?? ""}
                aria-invalid={field.errors !== null}
                onChange={(event) => field.onChange(event.target.value)}
                onBlur={field.props.onBlur}
                name={field.props.name}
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
          {loading ? "در حال ارسال..." : hasExistingAnswer ? "به‌روزرسانی پاسخ" : "ارسال پاسخ"}
        </Button>
      </Flex>
    </Form>
  );
}

export default AdminAnswerTicketForm;
