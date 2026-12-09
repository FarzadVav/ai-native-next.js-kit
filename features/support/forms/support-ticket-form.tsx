"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Form, useForm, Field as FormischField, type SubmitHandler } from "@formisch/react";

import Flex from "@/shared/ui/flex";
import Spacer from "@/shared/ui/spacer";
import { Input } from "@/shared/ui/input";
import { toast } from "@/shared/ui/toast";
import { Button } from "@/shared/ui/button";
import LinkButton from "@/shared/ui/link-button";
import { createLogger } from "@/services/logging/logging";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/shared/ui/field";
import { CreateSupportTicketSchema } from "../support.schemas";
import { createSupportTicket } from "../functions/support.create-ticket.function";

type SupportTicketFormProps = {
  currentUserId: string;
};

function SupportTicketForm({ currentUserId }: SupportTicketFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const form = useForm({
    schema: CreateSupportTicketSchema,
    initialInput: {
      title: "",
      description: "",
    },
  });

  const handleSubmit: SubmitHandler<typeof CreateSupportTicketSchema> = async (output) => {
    const log = createLogger("support", currentUserId);
    setLoading(true);

    try {
      const result = await createSupportTicket({
        title: output.title,
        description: output.description,
      });

      if (!result.success) {
        log.warn("Support ticket form submission failed", { reason: result.message });
        toast.add({
          title: "Submission failed",
          description: result.message,
          type: "error",
        });
        return;
      }

      log.info("Support ticket form submission succeeded", { ticketId: result.data?.id });
      toast.add({
        title: "Ticket submitted",
        description: result.message,
        type: "success",
      });

      router.push("/user/support");
      router.refresh();
    } catch (error) {
      log.error("Support ticket form threw an unexpected error", error);
      toast.add({
        title: "Something went wrong",
        description: "Could not submit your support ticket. Please try again.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form of={form} onSubmit={handleSubmit}>
      <Flex direction="col" gap="md">
        <FormischField of={form} path={["title"]}>
          {(field) => (
            <Field data-invalid={field.errors !== null}>
              <FieldLabel htmlFor="title">Title</FieldLabel>
              <Input
                id="title"
                type="text"
                placeholder="Brief summary of your issue"
                disabled={loading}
                value={field.input ?? ""}
                aria-invalid={field.errors !== null}
                {...field.props}
              />
              {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
            </Field>
          )}
        </FormischField>

        <FormischField of={form} path={["description"]}>
          {(field) => (
            <Field data-invalid={field.errors !== null}>
              <FieldLabel htmlFor="description">Description</FieldLabel>
              <textarea
                id="description"
                rows={5}
                placeholder="Describe your question or issue in detail..."
                disabled={loading}
                value={field.input ?? ""}
                aria-invalid={field.errors !== null}
                onChange={(event) => field.onChange(event.target.value)}
                onBlur={field.props.onBlur}
                name={field.props.name}
                className="bg-input/50 placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20 w-full min-w-0 rounded-2xl border border-transparent px-3 py-2 text-sm transition-[color,box-shadow] duration-200 outline-none focus-visible:ring-3 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:ring-3"
              />
              <FieldDescription>
                An admin will review your ticket and send a single response.
              </FieldDescription>
              {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
            </Field>
          )}
        </FormischField>
      </Flex>

      <Spacer />

      <Flex alignItems="center" justifyBetween="end">
        <LinkButton href="/user/support" variant="outline">
          Cancel
        </LinkButton>

        <Button type="submit" disabled={loading}>
          {loading ? "Submitting..." : "Submit Ticket"}
        </Button>
      </Flex>
    </Form>
  );
}

export default SupportTicketForm;
