"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import { toast } from "@/shared/ui/toast";
import { Card } from "@/shared/ui/card";
import { Button } from "@/shared/ui/button";
import LinkButton from "@/shared/ui/link-button";
import { createLogger } from "@/services/logging/logging";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/table";
import StatusBadge from "./status-badge";
import { formatShopPrice } from "../shop.helpers";
import { recheckOrderPayment } from "../functions/shop.recheck-order-payment.function";
import type { OrderDTO } from "../shop.types";

const DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

type UserOrdersTableProps = {
  orders: OrderDTO[];
  userId: string;
};

function UserOrdersTable({ orders, userId }: UserOrdersTableProps) {
  const router = useRouter();
  const [checkingOrderId, setCheckingOrderId] = useState<string | null>(null);

  const handleRecheck = async (orderId: string) => {
    const log = createLogger("shop", userId);
    setCheckingOrderId(orderId);

    try {
      const result = await recheckOrderPayment(orderId);

      if (!result.success) {
        log.warn("Client recheck payment failed", { orderId, reason: result.message });
        toast.add({
          title: "Verification failed",
          description: result.message,
          type: "error",
        });
        return;
      }

      toast.add({
        title: "Order updated",
        description: result.message,
        type: "success",
      });
      router.refresh();
    } catch (error) {
      log.error("Client recheck payment threw an unexpected error", error, { orderId });
      toast.add({
        title: "Something went wrong",
        description: "Could not check the payment status.",
        type: "error",
      });
    } finally {
      setCheckingOrderId(null);
    }
  };

  return (
    <Flex direction="col" gap="md" className="w-full">
      <Flex className="w-full" alignItems="center" justifyBetween="space-between" wrap="wrap">
        <Flex direction="col" gap="sm">
          <Text variant="title">My Orders</Text>
          <Text variant="sub-text">
            {orders.length} {orders.length === 1 ? "order" : "orders"} placed
          </Text>
        </Flex>

        <LinkButton href="/shop">Browse Shop</LinkButton>
      </Flex>

      <Card className="w-full py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Order Status</TableHead>
              <TableHead>Payment</TableHead>
              <TableHead>Ref ID</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-end">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-muted-foreground py-8 text-center">
                  You have no orders yet.
                </TableCell>
              </TableRow>
            ) : (
              orders.map((item) => {
                const isPending = item.payment.status === "pending";
                const isChecking = checkingOrderId === item.id;

                return (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">
                      <Flex direction="col" gap="none">
                        <span>{item.productTitle}</span>
                        <span className="text-muted-foreground font-mono text-xs">
                          {item.id.slice(0, 8)}
                        </span>
                      </Flex>
                    </TableCell>
                    <TableCell>{formatShopPrice(item.amount, item.currency)}</TableCell>
                    <TableCell>
                      <StatusBadge kind="order" status={item.status} />
                    </TableCell>
                    <TableCell>
                      <StatusBadge kind="payment" status={item.payment.status} />
                    </TableCell>
                    <TableCell className="text-muted-foreground font-mono text-xs">
                      {item.payment.refId ?? "—"}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {DATE_FORMATTER.format(new Date(item.createdAt))}
                    </TableCell>
                    <TableCell className="text-end">
                      {isPending ? (
                        <Flex justifyBetween="end" alignItems="center" gap="sm">
                          {item.payment.paymentUrl ? (
                            <Button
                              type="button"
                              size="sm"
                              nativeButton={false}
                              render={
                                <a href={item.payment.paymentUrl} rel="noopener noreferrer" />
                              }
                            >
                              Pay Now
                            </Button>
                          ) : null}
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={isChecking}
                            onClick={() => handleRecheck(item.id)}
                          >
                            {isChecking ? "Checking..." : "Verify"}
                          </Button>
                        </Flex>
                      ) : (
                        <Text variant="sub-text" inline>
                          —
                        </Text>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </Card>
    </Flex>
  );
}

export default UserOrdersTable;
