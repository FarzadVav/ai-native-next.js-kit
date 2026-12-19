"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CreditCardIcon, LockIcon, MessageSquareIcon, ShoppingBagIcon } from "lucide-react";

import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import { Card } from "@/shared/ui/card";
import { Badge } from "@/shared/ui/badge";
import { toast } from "@/shared/ui/toast";
import { Button } from "@/shared/ui/button";
import LinkButton from "@/shared/ui/link-button";
import { createLogger } from "@/services/logging/logging";
import ConfirmDialog from "@/features/admin/widgets/confirm-dialog";
import { closeAdminSupportTicket } from "@/features/admin/functions/admin.support-detail.function";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/table";
import SupportStatusBadge from "./support-status-badge";
import type { AdminSupportTicketDTO } from "../support.types";

const DATE_FORMATTER = new Intl.DateTimeFormat("fa-IR", {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

type AdminSupportTableProps = {
  tickets: AdminSupportTicketDTO[];
  currentUserId: string;
};

function AdminSupportTable({ tickets, currentUserId }: AdminSupportTableProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [ticketToClose, setTicketToClose] = useState<AdminSupportTicketDTO | null>(null);

  const handleConfirmClose = async () => {
    if (!ticketToClose) {
      return;
    }

    const log = createLogger("support", currentUserId);
    setLoading(true);

    try {
      const result = await closeAdminSupportTicket(ticketToClose.id);
      if (!result.success) {
        log.warn("Client close ticket failed", {
          ticketId: ticketToClose.id,
          reason: result.message,
        });
        toast.add({
          title: "بستن تیکت ناموفق بود",
          description: result.message,
          type: "error",
        });
        return;
      }

      log.info("Client closed support ticket", { ticketId: ticketToClose.id });
      toast.add({
        title: "تیکت بسته شد",
        description: result.message,
        type: "success",
      });
      setTicketToClose(null);
      router.refresh();
    } catch (error) {
      log.error("Client close ticket threw an unexpected error", error, {
        ticketId: ticketToClose.id,
      });
      toast.add({
        title: "خطا",
        description: "امکان بستن تیکت وجود نداشت.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Flex direction="col" gap="md" alignItems="stretch">
      <Flex direction="col" gap="sm">
        <Text variant="title">تیکت‌ها</Text>
        <Text variant="sub-text">{tickets.length} تیکت ثبت‌شده</Text>
      </Flex>

      <Card className="w-full py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>تیکت</TableHead>
              <TableHead>مشتری</TableHead>
              <TableHead>موارد سنجاق‌شده</TableHead>
              <TableHead>وضعیت</TableHead>
              <TableHead>تاریخ ثبت</TableHead>
              <TableHead>تاریخ پاسخ</TableHead>
              <TableHead className="text-end">عملیات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tickets.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-muted-foreground py-8 text-center">
                  تیکت پشتیبانی یافت نشد.
                </TableCell>
              </TableRow>
            ) : (
              tickets.map((ticket) => (
                <TableRow key={ticket.id}>
                  <TableCell className="font-medium">
                    <Flex direction="col" gap="none">
                      <Text>{ticket.title}</Text>
                      <Text variant="sub-text" dir="ltr">
                        #{ticket.id.slice(0, 8)}
                      </Text>
                    </Flex>
                  </TableCell>
                  <TableCell>
                    <Flex direction="col" gap="none">
                      <Text>{ticket.user.name}</Text>
                      <Text variant="sub-text" dir="ltr">
                        {ticket.user.phoneNumber ?? ticket.user.email}
                      </Text>
                    </Flex>
                  </TableCell>
                  <TableCell>
                    <Flex alignItems="center" gap="sm" wrap="wrap">
                      {ticket.order ? (
                        <Badge variant="outline">
                          <ShoppingBagIcon className="size-3" aria-hidden="true" />
                          سفارش {ticket.order.id.slice(0, 6)}
                        </Badge>
                      ) : null}
                      {ticket.payment ? (
                        <Badge variant="outline">
                          <CreditCardIcon className="size-3" aria-hidden="true" />
                          {ticket.payment.refId ? `پرداخت ${ticket.payment.refId}` : "پرداخت"}
                        </Badge>
                      ) : null}
                      {!ticket.order && !ticket.payment ? (
                        <Text variant="sub-text" inline>
                          —
                        </Text>
                      ) : null}
                    </Flex>
                  </TableCell>
                  <TableCell>
                    <SupportStatusBadge status={ticket.status} />
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {DATE_FORMATTER.format(new Date(ticket.createdAt))}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {ticket.answeredAt ? DATE_FORMATTER.format(new Date(ticket.answeredAt)) : "—"}
                  </TableCell>
                  <TableCell className="text-end">
                    <Flex justifyBetween="end" alignItems="center" gap="sm">
                      <LinkButton
                        href={`/admin/support/${encodeURIComponent(ticket.id)}`}
                        variant={ticket.status === "open" ? "default" : "outline"}
                        size="icon-sm"
                        aria-label={`باز کردن گفتگوی تیکت ${ticket.title}`}
                        title="گفتگو و جزئیات تیکت"
                      >
                        <MessageSquareIcon className="size-4" aria-hidden="true" />
                      </LinkButton>
                      {ticket.status !== "closed" ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          disabled={loading}
                          aria-label={`بستن تیکت ${ticket.title}`}
                          title="بستن تیکت"
                          onClick={() => setTicketToClose(ticket)}
                        >
                          <LockIcon className="size-4" aria-hidden="true" />
                        </Button>
                      ) : null}
                    </Flex>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      <ConfirmDialog
        open={ticketToClose !== null}
        onOpenChange={(open) => {
          if (!open) {
            setTicketToClose(null);
          }
        }}
        title="تیکت بسته شود؟"
        description={ticketToClose ? `آیا از بستن تیکت «${ticketToClose.title}» مطمئن هستید؟` : ""}
        confirmLabel="بستن تیکت"
        pendingLabel="در حال بستن..."
        confirmVariant="destructive"
        loading={loading}
        onConfirm={handleConfirmClose}
      />
    </Flex>
  );
}

export default AdminSupportTable;
