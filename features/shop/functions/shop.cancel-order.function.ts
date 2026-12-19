"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";

import { shopRepository } from "../shop.repository";
import { createLogger } from "@/services/logging/logging";
import { getShopActionErrorMessage, ORDER_STATUS_FA_LABELS } from "../shop.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type { OrderDTO } from "../shop.types";

export async function cancelPendingOrder(orderId: string): Promise<ServerFunctionResult<OrderDTO>> {
  const log = createLogger("shop", "user");

  try {
    const updatedOrder = await shopRepository.cancelPendingOrder(orderId);
    revalidatePath("/");
    revalidatePath("/user");
    revalidatePath("/user/orders");
    revalidatePath("/admin");
    revalidatePath("/admin/orders");

    return {
      success: true,
      message:
        updatedOrder.status === "cancelled"
          ? "سفارش در انتظار پرداخت با موفقیت لغو شد."
          : `وضعیت سفارش «${ORDER_STATUS_FA_LABELS[updatedOrder.status]}» است.`,
      data: updatedOrder,
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getShopActionErrorMessage(error, "امکان لغو سفارش وجود نداشت");
    log.error("Cancel pending order action failed", error, { orderId });
    return {
      success: false,
      message,
    };
  }
}
