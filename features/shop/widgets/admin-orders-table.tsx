"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import { toast } from "@/shared/ui/toast";
import { Card } from "@/shared/ui/card";
import { createLogger } from "@/services/logging/logging";
import ConfirmDialog from "@/features/admin/widgets/confirm-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/table";
import StatusBadge from "./status-badge";
import { formatShopPrice, ORDER_STATUS_LABELS } from "../shop.helpers";
import { updateOrderStatus } from "../functions/shop.admin-update-order-status.function";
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

const DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

type PendingStatusChange = {
  order: AdminOrderDTO;
  nextStatus: OrderStatus;
};

type AdminOrdersTableProps = {
  orders: AdminOrderDTO[];
  currentUserId: string;
};

function AdminOrdersTable({ orders, currentUserId }: AdminOrdersTableProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [pendingStatusChange, setPendingStatusChange] = useState<PendingStatusChange | null>(null);

  const handleConfirmStatusChange = async () => {
    if (!pendingStatusChange) {
      return;
    }

    const { order, nextStatus } = pendingStatusChange;
    const log = createLogger("shop", currentUserId);
    setLoading(true);

    try {
      const result = await updateOrderStatus(order.id, nextStatus);

      if (!result.success) {
        log.warn("Client update order status failed", {
          orderId: order.id,
          nextStatus,
          reason: result.message,
        });
        toast.add({
          title: "Status update failed",
          description: result.message,
          type: "error",
        });
        return;
      }

      log.info("Client update order status succeeded", { orderId: order.id, nextStatus });
      toast.add({
        title: "Order status updated",
        description: result.message,
        type: "success",
      });
      setPendingStatusChange(null);
      router.refresh();
    } catch (error) {
      log.error("Client update order status threw an unexpected error", error, {
        orderId: order.id,
        nextStatus,
      });
      toast.add({
        title: "Something went wrong",
        description: "Could not update the order status. Please try again.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Flex direction="col" gap="md" className="w-full">
      <Flex direction="col" gap="sm">
        <Text variant="title">Orders</Text>
        <Text variant="sub-text">
          {orders.length} {orders.length === 1 ? "order" : "orders"} recorded
        </Text>
      </Flex>

      <Card className="w-full py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Payment</TableHead>
              <TableHead>Ref ID</TableHead>
              <TableHead>Order Status</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-muted-foreground py-8 text-center">
                  No orders found.
                </TableCell>
              </TableRow>
            ) : (
              orders.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">
                    <Flex direction="col" gap="none">
                      <span>{item.productTitle}</span>
                      <span className="text-muted-foreground font-mono text-xs">
                        {item.id.slice(0, 8)}
                      </span>
                    </Flex>
                  </TableCell>
                  <TableCell>
                    <Flex direction="col" gap="none">
                      <span>{item.user.name}</span>
                      <span className="text-muted-foreground text-xs">
                        {item.user.phoneNumber ?? item.user.email}
                      </span>
                    </Flex>
                  </TableCell>
                  <TableCell>{formatShopPrice(item.amount, item.currency)}</TableCell>
                  <TableCell>
                    <StatusBadge kind="payment" status={item.payment.status} />
                  </TableCell>
                  <TableCell className="text-muted-foreground font-mono text-xs">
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
                          });
                        }
                      }}
                    >
                      <SelectTrigger
                        size="sm"
                        className="min-w-32"
                        aria-label={`Order status for ${item.id}`}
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
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      <ConfirmDialog
        open={pendingStatusChange !== null}
        onOpenChange={(open) => {
          if (!open) {
            setPendingStatusChange(null);
          }
        }}
        title="Change order status?"
        description={
          pendingStatusChange
            ? `Change order ${pendingStatusChange.order.id.slice(0, 8)} (${pendingStatusChange.order.productTitle}) status from ${ORDER_STATUS_LABELS[pendingStatusChange.order.status]} to ${ORDER_STATUS_LABELS[pendingStatusChange.nextStatus]}?`
            : ""
        }
        confirmLabel="Confirm"
        pendingLabel="Updating..."
        loading={loading}
        onConfirm={handleConfirmStatusChange}
      />
    </Flex>
  );
}

export default AdminOrdersTable;
