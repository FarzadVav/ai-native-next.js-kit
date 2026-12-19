"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Form, useForm, Field as FormischField, type SubmitHandler } from "@formisch/react";

import Flex from "@/shared/ui/flex";
import Spacer from "@/shared/ui/spacer";
import { Input } from "@/shared/ui/input";
import { Textarea } from "@/shared/ui/textarea";
import { toast } from "@/shared/ui/toast";
import { Button } from "@/shared/ui/button";
import LinkButton from "@/shared/ui/link-button";
import { createLogger } from "@/services/logging/logging";
import {
  formatShopPrice,
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
} from "@/features/shop/shop.helpers";
import type { OrderDTO } from "@/features/shop/shop.types";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/shared/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";
import { CreateSupportTicketSchema } from "../support.schemas";
import { createSupportTicket } from "../functions/support.create-ticket.function";

const NONE_VALUE = "__none__";

type SupportTicketFormProps = {
  currentUserId: string;
  orders?: OrderDTO[];
  initialOrderId?: string;
  initialPaymentId?: string;
};

function SupportTicketForm({
  currentUserId,
  orders = [],
  initialOrderId,
  initialPaymentId,
}: SupportTicketFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const initialOrder = initialOrderId
    ? orders.find((item) => item.id === initialOrderId)
    : undefined;
  const resolvedInitialOrderId = initialOrder?.id ?? "";
  const resolvedInitialPaymentId =
    initialPaymentId && orders.some((item) => item.payment.id === initialPaymentId)
      ? initialPaymentId
      : (initialOrder?.payment.id ?? "");

  const [selectedOrderId, setSelectedOrderId] = useState<string>(resolvedInitialOrderId);
  const [selectedPaymentId, setSelectedPaymentId] = useState<string>(resolvedInitialPaymentId);

  const orderItems: Record<string, string> = {
    [NONE_VALUE]: "بدون سفارش سنجاق‌شده",
    ...Object.fromEntries(
      orders.map((item) => [
        item.id,
        `${item.productTitle} — ${formatShopPrice(item.amount, item.currency)} (${ORDER_STATUS_LABELS[item.status]})`,
      ]),
    ),
  };

  const paymentItems: Record<string, string> = {
    [NONE_VALUE]: "بدون پرداخت سنجاق‌شده",
    ...Object.fromEntries(
      orders.map((item) => [
        item.payment.id,
        `${item.payment.refId ? `کد پیگیری ${item.payment.refId}` : `تراکنش #${item.payment.id.slice(0, 8)}`} — ${formatShopPrice(item.payment.amount, item.payment.currency)} (${PAYMENT_STATUS_LABELS[item.payment.status]})`,
      ]),
    ),
  };

  const form = useForm({
    schema: CreateSupportTicketSchema,
    initialInput: {
      title: "",
      description: "",
      orderId: resolvedInitialOrderId || null,
      paymentId: resolvedInitialPaymentId || null,
    },
  });

  const handleSubmit: SubmitHandler<typeof CreateSupportTicketSchema> = async (output) => {
    const log = createLogger("support", currentUserId);
    setLoading(true);

    try {
      const result = await createSupportTicket({
        title: output.title,
        description: output.description,
        orderId: selectedOrderId || null,
        paymentId: selectedPaymentId || null,
      });

      if (!result.success) {
        log.warn("Support ticket form submission failed", { reason: result.message });
        toast.add({
          title: "ثبت تیکت ناموفق بود",
          description: result.message,
          type: "error",
        });
        return;
      }

      log.info("Support ticket form submission succeeded", { ticketId: result.data?.id });
      toast.add({
        title: "تیکت ثبت شد",
        description: result.message,
        type: "success",
      });

      router.push(result.data?.id ? `/user/support/${result.data.id}` : "/user/support");
      router.refresh();
    } catch (error) {
      log.error("Support ticket form threw an unexpected error", error);
      toast.add({
        title: "خطا",
        description: "امکان ثبت تیکت پشتیبانی وجود نداشت. لطفاً دوباره تلاش کنید.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form of={form} onSubmit={handleSubmit}>
      <Flex direction="col" gap="md" alignItems="stretch">
        <FormischField of={form} path={["title"]}>
          {(field) => (
            <Field data-invalid={field.errors !== null}>
              <FieldLabel htmlFor="title">عنوان</FieldLabel>
              <Input
                id="title"
                type="text"
                placeholder="خلاصه کوتاه مشکل یا سوال شما"
                disabled={loading}
                value={field.input ?? ""}
                aria-invalid={field.errors !== null}
                {...field.props}
              />
              {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
            </Field>
          )}
        </FormischField>

        {orders.length > 0 ? (
          <>
            <Field>
              <FieldLabel htmlFor="ticket-order">سفارش مرتبط (اختیاری)</FieldLabel>
              <Select
                items={orderItems}
                value={selectedOrderId || NONE_VALUE}
                disabled={loading}
                onValueChange={(value) => {
                  const next = typeof value === "string" && value !== NONE_VALUE ? value : "";
                  setSelectedOrderId(next);
                  if (next) {
                    const matched = orders.find((item) => item.id === next);
                    if (matched) {
                      setSelectedPaymentId(matched.payment.id);
                    }
                  } else {
                    setSelectedPaymentId("");
                  }
                }}
              >
                <SelectTrigger id="ticket-order" className="w-full min-w-0">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE_VALUE}>بدون سفارش سنجاق‌شده</SelectItem>
                  {orders.map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {orderItems[item.id]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldDescription>
                با انتخاب سفارش، پرداخت مرتبط با آن نیز به‌صورت خودکار سنجاق می‌شود.
              </FieldDescription>
            </Field>

            <Field>
              <FieldLabel htmlFor="ticket-payment">پرداخت مرتبط (اختیاری)</FieldLabel>
              <Select
                items={paymentItems}
                value={selectedPaymentId || NONE_VALUE}
                disabled={loading}
                onValueChange={(value) => {
                  const next = typeof value === "string" && value !== NONE_VALUE ? value : "";
                  setSelectedPaymentId(next);
                }}
              >
                <SelectTrigger id="ticket-payment" className="w-full min-w-0">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE_VALUE}>بدون پرداخت سنجاق‌شده</SelectItem>
                  {orders.map((item) => (
                    <SelectItem key={item.payment.id} value={item.payment.id}>
                      {paymentItems[item.payment.id]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </>
        ) : null}

        <FormischField of={form} path={["description"]}>
          {(field) => (
            <Field data-invalid={field.errors !== null}>
              <FieldLabel htmlFor="description">توضیحات</FieldLabel>
              <Textarea
                id="description"
                rows={5}
                placeholder="سوال یا مشکل خود را با جزئیات شرح دهید..."
                disabled={loading}
                value={field.input ?? ""}
                aria-invalid={field.errors !== null}
                onChange={(event) => field.onChange(event.target.value)}
                onBlur={field.props.onBlur}
                name={field.props.name}
              />
              <FieldDescription>
                پس از ثبت تیکت، می‌توانید در صفحه تیکت به‌صورت مستقیم با پشتیبانی گفتگو کنید.
              </FieldDescription>
              {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
            </Field>
          )}
        </FormischField>
      </Flex>

      <Spacer />

      <Flex alignItems="center" justifyBetween="end" wrap="wrap" gap="sm">
        <LinkButton href="/user/support" variant="outline">
          انصراف
        </LinkButton>

        <Button type="submit" disabled={loading}>
          {loading ? "در حال ثبت..." : "ثبت تیکت"}
        </Button>
      </Flex>
    </Form>
  );
}

export default SupportTicketForm;
