"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckIcon, EyeIcon, XIcon } from "lucide-react";

import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import { toast } from "@/shared/ui/toast";
import { Card } from "@/shared/ui/card";
import { Button } from "@/shared/ui/button";
import { Separator } from "@/shared/ui/separator";
import { createLogger } from "@/services/logging/logging";
import ConfirmDialog from "@/features/admin/widgets/confirm-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/table";
import StatusBadge from "./status-badge";
import { formatShopPrice, ORDER_STATUS_LABELS } from "../shop.helpers";
import { updateOrderStatus } from "@/features/admin/functions/admin.update-order-status.function";
import type { AdminOrderDTO, OrderStatus } from "../shop.types";

const ORDER_STATUSES: OrderStatus[] = [
  "pending",
  "paid",
  "processing",
  "finished",
  "failed",
  "cancelled",
  "refunded",
];

type OrderFilter = "all" | "queue" | "finished" | "rejected";

const DATE_FORMATTER = new Intl.DateTimeFormat("fa-IR", {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

const DATE_TIME_FORMATTER = new Intl.DateTimeFormat("fa-IR", {
  year: "numeric",
  month: "short",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "UTC",
});

const NUMBER_FORMATTER = new Intl.NumberFormat("fa-IR");

type PendingStatusChange = {
  order: AdminOrderDTO;
  nextStatus: OrderStatus;
  kind: "approve" | "reject" | "status";
};

type AdminOrdersTableProps = {
  orders: AdminOrderDTO[];
  currentUserId: string;
};

function isQueueOrder(status: OrderStatus): boolean {
  return status === "pending" || status === "paid" || status === "processing";
}

function isRejectedOrder(status: OrderStatus): boolean {
  return status === "cancelled" || status === "failed" || status === "refunded";
}

function AdminOrdersTable({ orders, currentUserId }: AdminOrdersTableProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<OrderFilter>("all");
  const [selectedOrder, setSelectedOrder] = useState<AdminOrderDTO | null>(null);
  const [pendingStatusChange, setPendingStatusChange] = useState<PendingStatusChange | null>(null);

  const filteredOrders = orders.filter((item) => {
    if (filter === "queue") {
      return isQueueOrder(item.status);
    }
    if (filter === "finished") {
      return item.status === "finished";
    }
    if (filter === "rejected") {
      return isRejectedOrder(item.status);
    }
    return true;
  });

  const handleConfirmStatusChange = async () => {
    if (!pendingStatusChange) {
      return;
    }

    const { order, nextStatus, kind } = pendingStatusChange;
    const log = createLogger("shop", currentUserId);
    setLoading(true);

    try {
      const result = await updateOrderStatus(order.id, nextStatus);

      if (!result.success) {
        log.warn("Client update order status failed", {
          orderId: order.id,
          nextStatus,
          kind,
          reason: result.message,
        });
        toast.add({
          title:
            kind === "approve"
              ? "تایید سفارش ناموفق بود"
              : kind === "reject"
                ? "رد سفارش ناموفق بود"
                : "تغییر وضعیت ناموفق بود",
          description: result.message,
          type: "error",
        });
        return;
      }

      log.info("Client update order status succeeded", { orderId: order.id, nextStatus, kind });
      toast.add({
        title:
          kind === "approve"
            ? "سفارش تایید و تکمیل شد"
            : kind === "reject"
              ? "سفارش رد و لغو شد"
              : "وضعیت سفارش به‌روزرسانی شد",
        description: result.message,
        type: "success",
      });
      setPendingStatusChange(null);
      router.refresh();
    } catch (error) {
      log.error("Client update order status threw an unexpected error", error, {
        orderId: order.id,
        nextStatus,
        kind,
      });
      toast.add({
        title: "خطا",
        description: "امکان تغییر وضعیت سفارش وجود نداشت. لطفاً دوباره تلاش کنید.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const dialogTitle =
    pendingStatusChange?.kind === "approve"
      ? "سفارش تایید و تکمیل شود؟"
      : pendingStatusChange?.kind === "reject"
        ? "سفارش رد شود؟"
        : "وضعیت سفارش تغییر کند؟";

  const dialogDescription = pendingStatusChange
    ? pendingStatusChange.kind === "approve"
      ? `آیا سفارش ${pendingStatusChange.order.id.slice(0, 8)} (${pendingStatusChange.order.productTitle}) تایید و به وضعیت «تکمیل‌شده» منتقل شود؟`
      : pendingStatusChange.kind === "reject"
        ? pendingStatusChange.order.payment.status === "paid"
          ? `آیا سفارش ${pendingStatusChange.order.id.slice(0, 8)} رد و لغو شود؟ توجه: پرداخت این سفارش موفق ثبت شده است؛ در صورت عودت وجه، وضعیت را به «بازگشت وجه» تغییر دهید.`
          : `آیا سفارش ${pendingStatusChange.order.id.slice(0, 8)} (${pendingStatusChange.order.productTitle}) رد و لغو شود؟`
        : `آیا وضعیت سفارش ${pendingStatusChange.order.id.slice(0, 8)} (${pendingStatusChange.order.productTitle}) از «${ORDER_STATUS_LABELS[pendingStatusChange.order.status]}» به «${ORDER_STATUS_LABELS[pendingStatusChange.nextStatus]}» تغییر کند؟`
    : "";

  const dialogConfirmLabel =
    pendingStatusChange?.kind === "approve"
      ? "تایید سفارش"
      : pendingStatusChange?.kind === "reject"
        ? "رد سفارش"
        : "تایید";

  const dialogPendingLabel =
    pendingStatusChange?.kind === "approve"
      ? "در حال تایید..."
      : pendingStatusChange?.kind === "reject"
        ? "در حال رد..."
        : "در حال به‌روزرسانی...";

  return (
    <Flex direction="col" gap="md" alignItems="stretch">
      <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="md">
        <Flex direction="col" gap="sm">
          <Text variant="title">سفارش‌ها</Text>
          <Text variant="sub-text">{filteredOrders.length} سفارش در این نما</Text>
        </Flex>

        <Flex alignItems="center" gap="sm" wrap="wrap">
          <Button
            type="button"
            size="sm"
            variant={filter === "all" ? "default" : "outline"}
            onClick={() => setFilter("all")}
          >
            همه ({orders.length})
          </Button>
          <Button
            type="button"
            size="sm"
            variant={filter === "queue" ? "default" : "outline"}
            onClick={() => setFilter("queue")}
          >
            در صف انجام ({orders.filter((item) => isQueueOrder(item.status)).length})
          </Button>
          <Button
            type="button"
            size="sm"
            variant={filter === "finished" ? "default" : "outline"}
            onClick={() => setFilter("finished")}
          >
            تکمیل‌شده ({orders.filter((item) => item.status === "finished").length})
          </Button>
          <Button
            type="button"
            size="sm"
            variant={filter === "rejected" ? "default" : "outline"}
            onClick={() => setFilter("rejected")}
          >
            رد / ناموفق ({orders.filter((item) => isRejectedOrder(item.status)).length})
          </Button>
        </Flex>
      </Flex>

      <Card className="w-full py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>محصول</TableHead>
              <TableHead>مشتری</TableHead>
              <TableHead>مبلغ</TableHead>
              <TableHead>پرداخت</TableHead>
              <TableHead>کد پیگیری</TableHead>
              <TableHead>وضعیت سفارش</TableHead>
              <TableHead>تاریخ</TableHead>
              <TableHead className="text-end">عملیات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredOrders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-muted-foreground py-8 text-center">
                  سفارشی یافت نشد.
                </TableCell>
              </TableRow>
            ) : (
              filteredOrders.map((item) => {
                const canApprove = item.status !== "finished";
                const canReject =
                  item.status !== "cancelled" &&
                  item.status !== "failed" &&
                  item.status !== "refunded";

                return (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">
                      <Flex direction="col" gap="none">
                        <Text>{item.productTitle}</Text>
                        <Text variant="sub-text">
                          {item.telegramUsername
                            ? `${item.telegramDisplayName ?? ""} (${item.telegramUsername}) · `
                            : ""}
                          {item.id.slice(0, 8)}
                        </Text>
                      </Flex>
                    </TableCell>
                    <TableCell>
                      <Flex direction="col" gap="none">
                        <Text>
                          {item.buyerFirstName && item.buyerLastName
                            ? `${item.buyerFirstName} ${item.buyerLastName}`
                            : item.user.name}
                        </Text>
                        <Text variant="sub-text">
                          {item.user.phoneNumber ?? item.user.email}
                          {item.buyerNationalCode ? ` · کدملی: ${item.buyerNationalCode}` : ""}
                        </Text>
                      </Flex>
                    </TableCell>
                    <TableCell>{formatShopPrice(item.amount, item.currency)}</TableCell>
                    <TableCell>
                      <StatusBadge kind="payment" status={item.payment.status} />
                    </TableCell>
                    <TableCell className="text-muted-foreground font-mono text-xs" dir="ltr">
                      {item.payment.refId ?? "—"}
                    </TableCell>
                    <TableCell>
                      <Select
                        items={ORDER_STATUS_LABELS}
                        value={item.status}
                        disabled={loading}
                        onValueChange={(value) => {
                          if (
                            ORDER_STATUSES.includes(value as OrderStatus) &&
                            value !== item.status
                          ) {
                            setPendingStatusChange({
                              order: item,
                              nextStatus: value as OrderStatus,
                              kind: "status",
                            });
                          }
                        }}
                      >
                        <SelectTrigger
                          size="sm"
                          className="min-w-32"
                          aria-label={`وضعیت سفارش ${item.id}`}
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {ORDER_STATUSES.map((statusOption) => (
                            <SelectItem key={statusOption} value={statusOption}>
                              {ORDER_STATUS_LABELS[statusOption]}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {DATE_FORMATTER.format(new Date(item.createdAt))}
                    </TableCell>
                    <TableCell className="text-end">
                      <Flex justifyBetween="end" alignItems="center" gap="sm" wrap="wrap">
                        <Button
                          type="button"
                          variant="outline"
                          size="icon-sm"
                          disabled={loading}
                          aria-label={`جزئیات سفارش ${item.id}`}
                          title="مشاهده جزئیات کامل سفارش"
                          onClick={() => setSelectedOrder(item)}
                        >
                          <EyeIcon className="size-4" aria-hidden="true" />
                        </Button>
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          disabled={loading || !canApprove}
                          onClick={() =>
                            setPendingStatusChange({
                              order: item,
                              nextStatus: "finished",
                              kind: "approve",
                            })
                          }
                        >
                          <CheckIcon className="size-3.5" aria-hidden="true" />
                          تایید
                        </Button>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          disabled={loading || !canReject}
                          onClick={() =>
                            setPendingStatusChange({
                              order: item,
                              nextStatus: "cancelled",
                              kind: "reject",
                            })
                          }
                        >
                          <XIcon className="size-3.5" aria-hidden="true" />
                          رد
                        </Button>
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
                  <DialogTitle>{selectedOrder.productTitle}</DialogTitle>
                  <StatusBadge kind="order" status={selectedOrder.status} />
                </Flex>
                <DialogDescription>
                  شناسه سفارش: {selectedOrder.id.slice(0, 8)} ·{" "}
                  {DATE_TIME_FORMATTER.format(new Date(selectedOrder.createdAt))}
                </DialogDescription>
              </DialogHeader>

              <Flex direction="col" gap="sm" alignItems="stretch">
                <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="sm">
                  <Text variant="sub-text">مشتری</Text>
                  <Text>
                    {selectedOrder.buyerFirstName && selectedOrder.buyerLastName
                      ? `${selectedOrder.buyerFirstName} ${selectedOrder.buyerLastName}`
                      : selectedOrder.user.name}
                  </Text>
                </Flex>
                <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="sm">
                  <Text variant="sub-text">شماره تماس</Text>
                  <Text dir="ltr">{selectedOrder.user.phoneNumber ?? "—"}</Text>
                </Flex>
                {selectedOrder.buyerNationalCode ? (
                  <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="sm">
                    <Text variant="sub-text">کدملی</Text>
                    <Text dir="ltr">{selectedOrder.buyerNationalCode}</Text>
                  </Flex>
                ) : null}
                <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="sm">
                  <Text variant="sub-text">مبلغ</Text>
                  <Text>{formatShopPrice(selectedOrder.amount, selectedOrder.currency)}</Text>
                </Flex>
                {selectedOrder.starsAmount ? (
                  <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="sm">
                    <Text variant="sub-text">مقدار استارز</Text>
                    <Text>{NUMBER_FORMATTER.format(selectedOrder.starsAmount)} استارز</Text>
                  </Flex>
                ) : null}
                {selectedOrder.telegramUsername ? (
                  <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="sm">
                    <Text variant="sub-text">حساب تلگرام مقصد</Text>
                    <Text dir="ltr">
                      <span className="break-all">
                        {selectedOrder.telegramDisplayName
                          ? `${selectedOrder.telegramDisplayName} (${selectedOrder.telegramUsername})`
                          : selectedOrder.telegramUsername}
                      </span>
                    </Text>
                  </Flex>
                ) : null}
                {selectedOrder.telegramUserId ? (
                  <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="sm">
                    <Text variant="sub-text">شناسه عددی تلگرام</Text>
                    <Text dir="ltr">{selectedOrder.telegramUserId}</Text>
                  </Flex>
                ) : null}
                {selectedOrder.usdRateIrt ? (
                  <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="sm">
                    <Text variant="sub-text">نرخ دلار هنگام خرید</Text>
                    <Text>{formatShopPrice(selectedOrder.usdRateIrt, "IRT")}</Text>
                  </Flex>
                ) : null}
                {selectedOrder.unitPriceIrt ? (
                  <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="sm">
                    <Text variant="sub-text">قیمت هر استارز</Text>
                    <Text>{formatShopPrice(selectedOrder.unitPriceIrt, "IRT")}</Text>
                  </Flex>
                ) : null}

                <Separator />

                <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="sm">
                  <Text variant="sub-text">وضعیت پرداخت</Text>
                  <StatusBadge kind="payment" status={selectedOrder.payment.status} />
                </Flex>
                <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="sm">
                  <Text variant="sub-text">کد پیگیری (Ref ID)</Text>
                  <Text dir="ltr">
                    <span className="break-all">{selectedOrder.payment.refId ?? "—"}</span>
                  </Text>
                </Flex>
                <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="sm">
                  <Text variant="sub-text">شماره کارت</Text>
                  <Text dir="ltr">
                    <span className="break-all">{selectedOrder.payment.cardPan ?? "—"}</span>
                  </Text>
                </Flex>
                <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="sm">
                  <Text variant="sub-text">Authority</Text>
                  <Text variant="sub-text" dir="ltr">
                    <span className="break-all">{selectedOrder.payment.authority ?? "—"}</span>
                  </Text>
                </Flex>
              </Flex>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={pendingStatusChange !== null}
        onOpenChange={(open) => {
          if (!open) {
            setPendingStatusChange(null);
          }
        }}
        title={dialogTitle}
        description={dialogDescription}
        confirmLabel={dialogConfirmLabel}
        pendingLabel={dialogPendingLabel}
        confirmVariant={pendingStatusChange?.kind === "reject" ? "destructive" : "default"}
        loading={loading}
        onConfirm={handleConfirmStatusChange}
      />
    </Flex>
  );
}

export default AdminOrdersTable;
