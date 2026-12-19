"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { EyeIcon, MessageSquarePlusIcon } from "lucide-react";

import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import { Card } from "@/shared/ui/card";
import { toast } from "@/shared/ui/toast";
import { Button } from "@/shared/ui/button";
import LinkButton from "@/shared/ui/link-button";
import { Separator } from "@/shared/ui/separator";
import { createLogger } from "@/services/logging/logging";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/table";
import StatusBadge from "./status-badge";
import { formatShopPrice } from "../shop.helpers";
import { recheckOrderPayment } from "../functions/shop.recheck-order-payment.function";
import type { OrderDTO } from "../shop.types";

const DATE_TIME_FORMATTER = new Intl.DateTimeFormat("fa-IR", {
  year: "numeric",
  month: "short",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "UTC",
});

type UserPaymentsTableProps = {
  orders: OrderDTO[];
  userId: string;
};

function UserPaymentsTable({ orders, userId }: UserPaymentsTableProps) {
  const router = useRouter();
  const [checkingOrderId, setCheckingOrderId] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<OrderDTO | null>(null);

  const handleRecheck = async (orderId: string) => {
    const log = createLogger("shop", userId);
    setCheckingOrderId(orderId);

    try {
      const result = await recheckOrderPayment(orderId);

      if (!result.success) {
        log.warn("Client payment recheck failed", { orderId, reason: result.message });
        toast.add({
          title: "استعلام ناموفق بود",
          description: result.message,
          type: "error",
        });
        return;
      }

      toast.add({
        title: "وضعیت پرداخت به‌روزرسانی شد",
        description: result.message,
        type: "success",
      });
      router.refresh();
    } catch (error) {
      log.error("Client payment recheck threw an unexpected error", error, { orderId });
      toast.add({
        title: "خطا",
        description: "امکان بررسی وضعیت پرداخت وجود نداشت.",
        type: "error",
      });
    } finally {
      setCheckingOrderId(null);
    }
  };

  return (
    <Flex direction="col" gap="md" alignItems="stretch">
      <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="md">
        <Flex direction="col" gap="sm">
          <Text variant="title">پرداخت‌های من</Text>
          <Text variant="sub-text">{orders.length} تراکنش ثبت‌شده</Text>
        </Flex>

        <LinkButton href="/user/orders" variant="outline">
          مشاهده سفارش‌ها
        </LinkButton>
      </Flex>

      <Card className="w-full py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>سفارش مرتبط</TableHead>
              <TableHead>مبلغ</TableHead>
              <TableHead>وضعیت پرداخت</TableHead>
              <TableHead>کد پیگیری</TableHead>
              <TableHead>شماره کارت</TableHead>
              <TableHead>تاریخ تراکنش</TableHead>
              <TableHead className="text-end">عملیات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-muted-foreground py-8 text-center">
                  هنوز تراکنش پرداختی ثبت نشده است.
                </TableCell>
              </TableRow>
            ) : (
              orders.map((item) => {
                const { payment } = item;
                const isPending = payment.status === "pending";
                const isChecking = checkingOrderId === item.id;

                return (
                  <TableRow key={payment.id}>
                    <TableCell className="font-medium">
                      <Flex direction="col" gap="none">
                        <Text>{item.productTitle}</Text>
                        <Text variant="sub-text" dir="ltr">
                          #{item.id.slice(0, 8)}
                        </Text>
                      </Flex>
                    </TableCell>
                    <TableCell>{formatShopPrice(payment.amount, payment.currency)}</TableCell>
                    <TableCell>
                      <StatusBadge kind="payment" status={payment.status} />
                    </TableCell>
                    <TableCell className="text-muted-foreground font-mono text-xs" dir="ltr">
                      {payment.refId ?? "—"}
                    </TableCell>
                    <TableCell className="text-muted-foreground font-mono text-xs" dir="ltr">
                      {payment.cardPan ?? "—"}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {DATE_TIME_FORMATTER.format(new Date(payment.createdAt))}
                    </TableCell>
                    <TableCell className="text-end">
                      <Flex justifyBetween="end" alignItems="center" gap="sm" wrap="wrap">
                        {isPending && payment.paymentUrl ? (
                          <Button
                            type="button"
                            size="sm"
                            nativeButton={false}
                            render={<a href={payment.paymentUrl} rel="noopener noreferrer" />}
                          >
                            ادامه پرداخت
                          </Button>
                        ) : null}
                        {isPending ? (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={isChecking}
                            onClick={() => handleRecheck(item.id)}
                          >
                            {isChecking ? "در حال بررسی..." : "استعلام"}
                          </Button>
                        ) : null}
                        <Button
                          type="button"
                          variant="outline"
                          size="icon-sm"
                          aria-label={`جزئیات پرداخت ${payment.id}`}
                          title="جزئیات کامل پرداخت"
                          onClick={() => setSelectedOrder(item)}
                        >
                          <EyeIcon className="size-4" aria-hidden="true" />
                        </Button>
                        <LinkButton
                          href={`/user/support/new?orderId=${encodeURIComponent(item.id)}&paymentId=${encodeURIComponent(payment.id)}`}
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`ثبت تیکت برای پرداخت ${payment.id}`}
                          title="ثبت تیکت پشتیبانی برای این پرداخت"
                        >
                          <MessageSquarePlusIcon className="size-4" aria-hidden="true" />
                        </LinkButton>
                      </Flex>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </Card>

      <Dialog
        open={selectedOrder !== null}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedOrder(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-lg">
          {selectedOrder ? (
            <>
              <DialogHeader>
                <Flex alignItems="center" justifyBetween="space-between" gap="sm" wrap="wrap">
                  <DialogTitle>جزئیات کامل پرداخت</DialogTitle>
                  <StatusBadge kind="payment" status={selectedOrder.payment.status} />
                </Flex>
                <DialogDescription>
                  مربوط به سفارش «{selectedOrder.productTitle}» (#{selectedOrder.id.slice(0, 8)})
                </DialogDescription>
              </DialogHeader>

              <Flex direction="col" gap="sm" alignItems="stretch">
                <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="sm">
                  <Text variant="sub-text">مبلغ پرداختی</Text>
                  <Text>
                    {formatShopPrice(selectedOrder.payment.amount, selectedOrder.payment.currency)}
                  </Text>
                </Flex>
                <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="sm">
                  <Text variant="sub-text">کد پیگیری (Ref ID)</Text>
                  <Text dir="ltr">
                    <span className="break-all">{selectedOrder.payment.refId ?? "—"}</span>
                  </Text>
                </Flex>
                <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="sm">
                  <Text variant="sub-text">شناسه Authority</Text>
                  <Text variant="sub-text" dir="ltr">
                    <span className="break-all">{selectedOrder.payment.authority ?? "—"}</span>
                  </Text>
                </Flex>
                <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="sm">
                  <Text variant="sub-text">شماره کارت پرداخت‌کننده</Text>
                  <Text dir="ltr">
                    <span className="break-all">{selectedOrder.payment.cardPan ?? "—"}</span>
                  </Text>
                </Flex>
                <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="sm">
                  <Text variant="sub-text">کارمزد درگاه</Text>
                  <Text>
                    {selectedOrder.payment.fee !== null
                      ? `${formatShopPrice(selectedOrder.payment.fee, selectedOrder.payment.currency)}${selectedOrder.payment.feeType ? ` (${selectedOrder.payment.feeType})` : ""}`
                      : "—"}
                  </Text>
                </Flex>
                <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="sm">
                  <Text variant="sub-text">وضعیت سفارش</Text>
                  <StatusBadge kind="order" status={selectedOrder.status} />
                </Flex>
                <Separator />
                <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="sm">
                  <Text variant="sub-text">تاریخ ثبت</Text>
                  <Text variant="sub-text">
                    {DATE_TIME_FORMATTER.format(new Date(selectedOrder.payment.createdAt))}
                  </Text>
                </Flex>
                <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="sm">
                  <Text variant="sub-text">تاریخ تایید</Text>
                  <Text variant="sub-text">
                    {selectedOrder.payment.verifiedAt
                      ? DATE_TIME_FORMATTER.format(new Date(selectedOrder.payment.verifiedAt))
                      : "—"}
                  </Text>
                </Flex>
                {selectedOrder.payment.gatewayMessage ? (
                  <Flex direction="col" gap="none">
                    <Text variant="sub-text">پیام درگاه پرداخت</Text>
                    <Text>{selectedOrder.payment.gatewayMessage}</Text>
                  </Flex>
                ) : null}
              </Flex>

              <DialogFooter>
                <LinkButton
                  href={`/user/support/new?orderId=${encodeURIComponent(selectedOrder.id)}&paymentId=${encodeURIComponent(selectedOrder.payment.id)}`}
                  variant="outline"
                >
                  <MessageSquarePlusIcon className="size-4" aria-hidden="true" />
                  ثبت تیکت برای این پرداخت
                </LinkButton>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </Flex>
  );
}

export default UserPaymentsTable;
