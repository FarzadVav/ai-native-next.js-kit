"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { EyeIcon, MessageSquarePlusIcon } from "lucide-react";

import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import { toast } from "@/shared/ui/toast";
import { Card } from "@/shared/ui/card";
import { Button } from "@/shared/ui/button";
import LinkButton from "@/shared/ui/link-button";
import { Separator } from "@/shared/ui/separator";
import { createLogger } from "@/services/logging/logging";
import ConfirmDialog from "@/features/admin/widgets/confirm-dialog";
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
import { cancelPendingOrder } from "../functions/shop.cancel-order.function";
import type { OrderDTO } from "../shop.types";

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

type UserOrdersTableProps = {
  orders: OrderDTO[];
  userId: string;
};

function UserOrdersTable({ orders, userId }: UserOrdersTableProps) {
  const router = useRouter();
  const [checkingOrderId, setCheckingOrderId] = useState<string | null>(null);
  const [cancellingOrderId, setCancellingOrderId] = useState<string | null>(null);
  const [orderToCancel, setOrderToCancel] = useState<OrderDTO | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<OrderDTO | null>(null);

  const handleRecheck = async (orderId: string) => {
    const log = createLogger("shop", userId);
    setCheckingOrderId(orderId);

    try {
      const result = await recheckOrderPayment(orderId);

      if (!result.success) {
        log.warn("Client recheck payment failed", { orderId, reason: result.message });
        toast.add({
          title: "استعلام ناموفق بود",
          description: result.message,
          type: "error",
        });
        return;
      }

      toast.add({
        title: "وضعیت سفارش به‌روزرسانی شد",
        description: result.message,
        type: "success",
      });
      router.refresh();
    } catch (error) {
      log.error("Client recheck payment threw an unexpected error", error, { orderId });
      toast.add({
        title: "خطا",
        description: "امکان بررسی وضعیت پرداخت وجود نداشت.",
        type: "error",
      });
    } finally {
      setCheckingOrderId(null);
    }
  };

  const handleConfirmCancel = async () => {
    if (!orderToCancel) {
      return;
    }

    const orderId = orderToCancel.id;
    const log = createLogger("shop", userId);
    setCancellingOrderId(orderId);

    try {
      const result = await cancelPendingOrder(orderId);

      if (!result.success) {
        log.warn("Client cancel order failed", { orderId, reason: result.message });
        toast.add({
          title: "لغو سفارش ناموفق بود",
          description: result.message,
          type: "error",
        });
        return;
      }

      toast.add({
        title: "وضعیت سفارش به‌روزرسانی شد",
        description: result.message,
        type: "success",
      });
      setOrderToCancel(null);
      router.refresh();
    } catch (error) {
      log.error("Client cancel order threw an unexpected error", error, { orderId });
      toast.add({
        title: "خطا",
        description: "امکان لغو سفارش وجود نداشت.",
        type: "error",
      });
    } finally {
      setCancellingOrderId(null);
    }
  };

  return (
    <Flex direction="col" gap="md" alignItems="stretch">
      <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="md">
        <Flex direction="col" gap="sm">
          <Text variant="title">سفارش‌های من</Text>
          <Text variant="sub-text">{orders.length} سفارش ثبت‌شده</Text>
        </Flex>

        <LinkButton href="/#buy-stars">خرید استارز</LinkButton>
      </Flex>

      <Card className="w-full py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>محصول</TableHead>
              <TableHead>مبلغ</TableHead>
              <TableHead>وضعیت سفارش</TableHead>
              <TableHead>پرداخت</TableHead>
              <TableHead>کد پیگیری</TableHead>
              <TableHead>تاریخ</TableHead>
              <TableHead className="text-end">عملیات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-muted-foreground py-8 text-center">
                  هنوز سفارشی ثبت نکرده‌اید.
                </TableCell>
              </TableRow>
            ) : (
              orders.map((item) => {
                const isPending = item.payment.status === "pending";
                const isCancellable =
                  item.status === "pending" && item.payment.status === "pending";
                const isChecking = checkingOrderId === item.id;
                const isCancelling = cancellingOrderId === item.id;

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
                    <TableCell>{formatShopPrice(item.amount, item.currency)}</TableCell>
                    <TableCell>
                      <StatusBadge kind="order" status={item.status} />
                    </TableCell>
                    <TableCell>
                      <StatusBadge kind="payment" status={item.payment.status} />
                    </TableCell>
                    <TableCell className="text-muted-foreground font-mono text-xs" dir="ltr">
                      {item.payment.refId ?? "—"}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {DATE_FORMATTER.format(new Date(item.createdAt))}
                    </TableCell>
                    <TableCell className="text-end">
                      <Flex justifyBetween="end" alignItems="center" gap="sm" wrap="wrap">
                        {isPending && item.payment.paymentUrl ? (
                          <Button
                            type="button"
                            size="sm"
                            nativeButton={false}
                            render={<a href={item.payment.paymentUrl} rel="noopener noreferrer" />}
                          >
                            پرداخت
                          </Button>
                        ) : null}
                        {isPending ? (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={isChecking || isCancelling}
                            onClick={() => handleRecheck(item.id)}
                          >
                            {isChecking ? "در حال بررسی..." : "استعلام"}
                          </Button>
                        ) : null}
                        {isCancellable ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={isChecking || isCancelling}
                            onClick={() => setOrderToCancel(item)}
                          >
                            لغو
                          </Button>
                        ) : null}
                        <Button
                          type="button"
                          variant="outline"
                          size="icon-sm"
                          aria-label={`جزئیات سفارش ${item.id}`}
                          title="جزئیات کامل سفارش"
                          onClick={() => setSelectedOrder(item)}
                        >
                          <EyeIcon className="size-4" aria-hidden="true" />
                        </Button>
                        <LinkButton
                          href={`/user/support/new?orderId=${encodeURIComponent(item.id)}&paymentId=${encodeURIComponent(item.payment.id)}`}
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`ثبت تیکت برای سفارش ${item.id}`}
                          title="ثبت تیکت پشتیبانی برای این سفارش"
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
                  <Text variant="sub-text">مبلغ نهایی</Text>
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
                {selectedOrder.buyerFirstName || selectedOrder.buyerLastName ? (
                  <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="sm">
                    <Text variant="sub-text">مشخصات احراز هویت</Text>
                    <Text>
                      {[selectedOrder.buyerFirstName, selectedOrder.buyerLastName]
                        .filter(Boolean)
                        .join(" ")}
                      {selectedOrder.buyerNationalCode
                        ? ` (${selectedOrder.buyerNationalCode})`
                        : ""}
                    </Text>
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
                  <Text variant="sub-text">آخرین به‌روزرسانی</Text>
                  <Text variant="sub-text">
                    {DATE_TIME_FORMATTER.format(new Date(selectedOrder.updatedAt))}
                  </Text>
                </Flex>
              </Flex>

              <DialogFooter>
                <LinkButton
                  href={`/user/support/new?orderId=${encodeURIComponent(selectedOrder.id)}&paymentId=${encodeURIComponent(selectedOrder.payment.id)}`}
                  variant="outline"
                >
                  <MessageSquarePlusIcon className="size-4" aria-hidden="true" />
                  ثبت تیکت برای این سفارش
                </LinkButton>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={orderToCancel !== null}
        onOpenChange={(open) => {
          if (!open) {
            setOrderToCancel(null);
          }
        }}
        title="سفارش در انتظار پرداخت لغو شود؟"
        description={
          orderToCancel
            ? `آیا سفارش «${orderToCancel.productTitle}» (کد ${orderToCancel.id.slice(0, 8)}) لغو شود؟ پیش از لغو، وضعیت پرداخت از درگاه استعلام می‌شود.`
            : ""
        }
        confirmLabel="تایید لغو"
        pendingLabel="در حال لغو..."
        confirmVariant="destructive"
        loading={cancellingOrderId !== null}
        onConfirm={handleConfirmCancel}
      />
    </Flex>
  );
}

export default UserOrdersTable;
