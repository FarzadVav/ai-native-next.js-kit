"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Form, reset, useForm, Field as FormischField, type SubmitHandler } from "@formisch/react";
import {
  ArrowRightIcon,
  CreditCardIcon,
  LockIcon,
  RotateCcwIcon,
  SendIcon,
  ShoppingBagIcon,
} from "lucide-react";

import Flex from "@/shared/ui/flex";
import Grid from "@/shared/ui/grid";
import Text from "@/shared/ui/text";
import Spacer from "@/shared/ui/spacer";
import { Badge } from "@/shared/ui/badge";
import { toast } from "@/shared/ui/toast";
import { Button } from "@/shared/ui/button";
import { Textarea } from "@/shared/ui/textarea";
import LinkButton from "@/shared/ui/link-button";
import { Separator } from "@/shared/ui/separator";
import { createLogger } from "@/services/logging/logging";
import StatusBadge from "@/features/shop/widgets/status-badge";
import { formatShopPrice } from "@/features/shop/shop.helpers";
import ConfirmDialog from "@/features/admin/widgets/confirm-dialog";
import { Field, FieldError, FieldLabel } from "@/shared/ui/field";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card";
import {
  closeAdminSupportTicket,
  reopenAdminSupportTicket,
  replyToAdminSupportTicket,
} from "@/features/admin/functions/admin.support-detail.function";
import { SupportMessageFormSchema } from "../support.schemas";
import SupportStatusBadge from "./support-status-badge";
import type { SupportTicketDetailDTO } from "../support.types";

const DATE_TIME_FORMATTER = new Intl.DateTimeFormat("fa-IR", {
  year: "numeric",
  month: "short",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "UTC",
});

type AdminSupportTicketThreadProps = {
  ticket: SupportTicketDetailDTO;
  currentUserId: string;
};

function AdminSupportTicketThread({ ticket, currentUserId }: AdminSupportTicketThreadProps) {
  const router = useRouter();
  const [sending, setSending] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);
  const [confirmCloseOpen, setConfirmCloseOpen] = useState(false);
  const [confirmReopenOpen, setConfirmReopenOpen] = useState(false);

  const isClosed = ticket.status === "closed";

  const form = useForm({
    schema: SupportMessageFormSchema,
    initialInput: {
      body: "",
    },
  });

  const handleReplySubmit: SubmitHandler<typeof SupportMessageFormSchema> = async (output) => {
    const log = createLogger("support", currentUserId);
    setSending(true);

    try {
      const result = await replyToAdminSupportTicket({
        ticketId: ticket.id,
        body: output.body,
      });

      if (!result.success) {
        log.warn("Admin support reply failed", { ticketId: ticket.id, reason: result.message });
        toast.add({
          title: "ارسال پاسخ ناموفق بود",
          description: result.message,
          type: "error",
        });
        return;
      }

      log.info("Admin support reply sent", { ticketId: ticket.id });
      toast.add({
        title: "پاسخ ارسال شد",
        description: result.message,
        type: "success",
      });
      reset(form);
      router.refresh();
    } catch (error) {
      log.error("Admin support reply threw an unexpected error", error, { ticketId: ticket.id });
      toast.add({
        title: "خطا",
        description: "امکان ارسال پاسخ وجود نداشت. لطفاً دوباره تلاش کنید.",
        type: "error",
      });
    } finally {
      setSending(false);
    }
  };

  const handleCloseTicket = async () => {
    const log = createLogger("support", currentUserId);
    setStatusLoading(true);

    try {
      const result = await closeAdminSupportTicket(ticket.id);
      if (!result.success) {
        log.warn("Admin close ticket failed", { ticketId: ticket.id, reason: result.message });
        toast.add({
          title: "بستن تیکت ناموفق بود",
          description: result.message,
          type: "error",
        });
        return;
      }

      log.info("Admin closed ticket", { ticketId: ticket.id });
      toast.add({
        title: "تیکت بسته شد",
        description: result.message,
        type: "success",
      });
      setConfirmCloseOpen(false);
      router.refresh();
    } catch (error) {
      log.error("Admin close ticket threw an unexpected error", error, { ticketId: ticket.id });
      toast.add({
        title: "خطا",
        description: "امکان بستن تیکت وجود نداشت.",
        type: "error",
      });
    } finally {
      setStatusLoading(false);
    }
  };

  const handleReopenTicket = async () => {
    const log = createLogger("support", currentUserId);
    setStatusLoading(true);

    try {
      const result = await reopenAdminSupportTicket(ticket.id);
      if (!result.success) {
        log.warn("Admin reopen ticket failed", { ticketId: ticket.id, reason: result.message });
        toast.add({
          title: "بازگشایی تیکت ناموفق بود",
          description: result.message,
          type: "error",
        });
        return;
      }

      log.info("Admin reopened ticket", { ticketId: ticket.id });
      toast.add({
        title: "تیکت بازگشایی شد",
        description: result.message,
        type: "success",
      });
      setConfirmReopenOpen(false);
      router.refresh();
    } catch (error) {
      log.error("Admin reopen ticket threw an unexpected error", error, { ticketId: ticket.id });
      toast.add({
        title: "خطا",
        description: "امکان بازگشایی تیکت وجود نداشت.",
        type: "error",
      });
    } finally {
      setStatusLoading(false);
    }
  };

  return (
    <Flex direction="col" gap="lg" alignItems="stretch">
      <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="md">
        <LinkButton href="/admin/support" variant="ghost" size="sm">
          <ArrowRightIcon className="size-4" aria-hidden="true" />
          بازگشت به لیست تیکت‌ها
        </LinkButton>

        <Flex alignItems="center" gap="sm" wrap="wrap">
          <SupportStatusBadge status={ticket.status} />
          {isClosed ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={statusLoading}
              onClick={() => setConfirmReopenOpen(true)}
            >
              <RotateCcwIcon className="size-4" aria-hidden="true" />
              بازگشایی تیکت
            </Button>
          ) : (
            <Button
              type="button"
              variant="destructive"
              size="sm"
              disabled={statusLoading}
              onClick={() => setConfirmCloseOpen(true)}
            >
              <LockIcon className="size-4" aria-hidden="true" />
              بستن تیکت
            </Button>
          )}
        </Flex>
      </Flex>

      <Card>
        <CardHeader>
          <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="sm">
            <CardTitle>{ticket.title}</CardTitle>
            <Text variant="sub-text" dir="ltr" inline>
              #{ticket.id.slice(0, 8)}
            </Text>
          </Flex>
          <CardDescription className="break-words">
            مشتری: {ticket.user.name} ({ticket.user.phoneNumber ?? ticket.user.email}) · ثبت‌شده در{" "}
            {DATE_TIME_FORMATTER.format(new Date(ticket.createdAt))}
          </CardDescription>
        </CardHeader>
      </Card>

      {ticket.order || ticket.payment ? (
        <Grid cols={{ base: 1, tablet: 2 }} gap="md">
          {ticket.order ? (
            <Card className="border-primary/25">
              <CardHeader>
                <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="sm">
                  <Flex alignItems="center" gap="sm">
                    <ShoppingBagIcon className="text-primary size-4" aria-hidden="true" />
                    <CardTitle>سفارش سنجاق‌شده</CardTitle>
                  </Flex>
                  <StatusBadge kind="order" status={ticket.order.status} />
                </Flex>
              </CardHeader>
              <CardContent>
                <Flex direction="col" gap="sm" alignItems="stretch">
                  <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="sm">
                    <Text variant="sub-text">محصول</Text>
                    <Text>{ticket.order.productTitle}</Text>
                  </Flex>
                  <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="sm">
                    <Text variant="sub-text">مبلغ</Text>
                    <Text>{formatShopPrice(ticket.order.amount, ticket.order.currency)}</Text>
                  </Flex>
                  {ticket.order.telegramUsername ? (
                    <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="sm">
                      <Text variant="sub-text">آیدی تلگرام</Text>
                      <Text dir="ltr">
                        <span className="break-all">{ticket.order.telegramUsername}</span>
                      </Text>
                    </Flex>
                  ) : null}
                  <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="sm">
                    <Text variant="sub-text">شناسه سفارش</Text>
                    <Text variant="sub-text" dir="ltr">
                      {ticket.order.id.slice(0, 8)}
                    </Text>
                  </Flex>
                </Flex>
              </CardContent>
            </Card>
          ) : null}

          {ticket.payment ? (
            <Card className="border-secondary/25">
              <CardHeader>
                <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="sm">
                  <Flex alignItems="center" gap="sm">
                    <CreditCardIcon className="text-secondary size-4" aria-hidden="true" />
                    <CardTitle>پرداخت سنجاق‌شده</CardTitle>
                  </Flex>
                  <StatusBadge kind="payment" status={ticket.payment.status} />
                </Flex>
              </CardHeader>
              <CardContent>
                <Flex direction="col" gap="sm" alignItems="stretch">
                  <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="sm">
                    <Text variant="sub-text">مبلغ</Text>
                    <Text>{formatShopPrice(ticket.payment.amount, ticket.payment.currency)}</Text>
                  </Flex>
                  <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="sm">
                    <Text variant="sub-text">کد پیگیری (Ref ID)</Text>
                    <Text dir="ltr">
                      <span className="break-all">{ticket.payment.refId ?? "—"}</span>
                    </Text>
                  </Flex>
                  <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="sm">
                    <Text variant="sub-text">Authority</Text>
                    <Text variant="sub-text" dir="ltr">
                      <span className="break-all">
                        {ticket.payment.authority ? ticket.payment.authority.slice(0, 14) : "—"}
                      </span>
                    </Text>
                  </Flex>
                  <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="sm">
                    <Text variant="sub-text">تاریخ</Text>
                    <Text variant="sub-text">
                      {DATE_TIME_FORMATTER.format(new Date(ticket.payment.createdAt))}
                    </Text>
                  </Flex>
                </Flex>
              </CardContent>
            </Card>
          ) : null}
        </Grid>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>گفتگو</CardTitle>
          <CardDescription>{ticket.messages.length} پیام ثبت‌شده</CardDescription>
        </CardHeader>
        <Separator />
        <CardContent>
          <Flex direction="col" gap="md" alignItems="stretch">
            {ticket.messages.length === 0 ? (
              <Text variant="sub-text">هنوز پیامی در این تیکت ثبت نشده است.</Text>
            ) : (
              ticket.messages.map((message) => {
                const isAdminMessage = message.senderRole === "admin";
                return (
                  <div
                    key={message.id}
                    className={
                      isAdminMessage
                        ? "border-primary/30 bg-primary/10 ms-auto w-full max-w-2xl rounded-xl border p-4"
                        : "border-border bg-background/60 me-auto w-full max-w-2xl rounded-xl border p-4"
                    }
                  >
                    <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="sm">
                      <Flex alignItems="center" gap="sm">
                        <Badge variant={isAdminMessage ? "default" : "outline"}>
                          {isAdminMessage ? "پشتیبانی" : "مشتری"}
                        </Badge>
                        <Text variant="sub-text" inline>
                          {message.senderName ?? (isAdminMessage ? "مدیر" : ticket.user.name)}
                        </Text>
                      </Flex>
                      <Text variant="sub-text" inline>
                        {DATE_TIME_FORMATTER.format(new Date(message.createdAt))}
                      </Text>
                    </Flex>
                    <Spacer size="sm" />
                    <div className="break-words whitespace-pre-wrap">
                      <Text>{message.body}</Text>
                    </div>
                  </div>
                );
              })
            )}
          </Flex>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>ارسال پاسخ پشتیبانی</CardTitle>
          {isClosed ? (
            <CardDescription>
              این تیکت بسته شده است. برای ارسال پاسخ جدید ابتدا تیکت را بازگشایی کنید.
            </CardDescription>
          ) : (
            <CardDescription>
              پاسخ شما بلافاصله برای مشتری در پروفایل او نمایش داده می‌شود.
            </CardDescription>
          )}
        </CardHeader>
        <CardContent>
          <Form of={form} onSubmit={handleReplySubmit}>
            <Flex direction="col" gap="md" alignItems="stretch">
              <FormischField of={form} path={["body"]}>
                {(field) => (
                  <Field data-invalid={field.errors !== null}>
                    <FieldLabel htmlFor="admin-ticket-reply">متن پیام</FieldLabel>
                    <Textarea
                      id="admin-ticket-reply"
                      rows={4}
                      placeholder={
                        isClosed ? "تیکت بسته شده است..." : "پاسخ خود را برای مشتری بنویسید..."
                      }
                      disabled={sending || isClosed}
                      value={field.input ?? ""}
                      aria-invalid={field.errors !== null}
                      name={field.props.name}
                      onBlur={field.props.onBlur}
                      onChange={(event) => field.onChange(event.currentTarget.value)}
                    />
                    {field.errors && (
                      <FieldError errors={field.errors.map((message) => ({ message }))} />
                    )}
                  </Field>
                )}
              </FormischField>

              <Flex justifyBetween="end">
                <Button type="submit" disabled={sending || isClosed}>
                  <SendIcon className="size-4" aria-hidden="true" />
                  {sending ? "در حال ارسال..." : "ارسال پاسخ"}
                </Button>
              </Flex>
            </Flex>
          </Form>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={confirmCloseOpen}
        onOpenChange={setConfirmCloseOpen}
        title="تیکت بسته شود؟"
        description={`آیا تیکت «${ticket.title}» بسته شود؟ پس از بستن تیکت، مشتری امکان ارسال پیام جدید نخواهد داشت.`}
        confirmLabel="بستن تیکت"
        pendingLabel="در حال بستن..."
        confirmVariant="destructive"
        loading={statusLoading}
        onConfirm={handleCloseTicket}
      />

      <ConfirmDialog
        open={confirmReopenOpen}
        onOpenChange={setConfirmReopenOpen}
        title="تیکت بازگشایی شود؟"
        description={`آیا تیکت «${ticket.title}» مجدداً باز شود تا گفتگو ادامه یابد؟`}
        confirmLabel="بازگشایی"
        pendingLabel="در حال بازگشایی..."
        loading={statusLoading}
        onConfirm={handleReopenTicket}
      />
    </Flex>
  );
}

export default AdminSupportTicketThread;
