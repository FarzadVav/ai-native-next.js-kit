"use client";

import { CreditCardIcon, MessageSquareIcon, ShoppingBagIcon } from "lucide-react";

import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import { Card } from "@/shared/ui/card";
import { Badge } from "@/shared/ui/badge";
import LinkButton from "@/shared/ui/link-button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/table";
import SupportStatusBadge from "./support-status-badge";
import type { SupportTicketDTO } from "../support.types";

const DATE_FORMATTER = new Intl.DateTimeFormat("fa-IR", {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

type UserSupportTableProps = {
  tickets: SupportTicketDTO[];
};

function UserSupportTable({ tickets }: UserSupportTableProps) {
  return (
    <Flex direction="col" gap="md" alignItems="stretch">
      <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="md">
        <Flex direction="col" gap="sm">
          <Text variant="title">تیکت‌های من</Text>
          <Text variant="sub-text">{tickets.length} تیکت ثبت‌شده</Text>
        </Flex>

        <LinkButton href="/user/support/new">تیکت جدید</LinkButton>
      </Flex>

      <Card className="w-full py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>تیکت</TableHead>
              <TableHead>موارد سنجاق‌شده</TableHead>
              <TableHead>وضعیت</TableHead>
              <TableHead>تاریخ ثبت</TableHead>
              <TableHead>آخرین پاسخ</TableHead>
              <TableHead className="text-end">گفتگو</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tickets.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-muted-foreground py-8 text-center">
                  هنوز تیکت پشتیبانی ثبت نکرده‌اید.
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
                    <LinkButton
                      href={`/user/support/${encodeURIComponent(ticket.id)}`}
                      variant={ticket.status === "answered" ? "default" : "outline"}
                      size="sm"
                    >
                      <MessageSquareIcon className="size-4" aria-hidden="true" />
                      گفتگو
                    </LinkButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </Flex>
  );
}

export default UserSupportTable;
