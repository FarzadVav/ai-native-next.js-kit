"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";

import { createLogger } from "@/services/logging/logging";
import { shopRepository } from "@/features/shop/shop.repository";
import { getShopActionErrorMessage, ORDER_STATUS_FA_LABELS } from "@/features/shop/shop.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type { AdminOrderDTO, OrderStatus } from "@/features/shop/shop.types";

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
): Promise<ServerFunctionResult<AdminOrderDTO>> {
  const log = createLogger("admin", "admin");

  try {
    const updated = await shopRepository.adminUpdateOrderStatus(orderId, status);
    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath("/user");
    revalidatePath("/user/orders");
    revalidatePath("/user/payments");

    log.info("Admin update order status action completed", {
      orderId: updated.id,
      status: updated.status,
    });
    return {
      success: true,
      message: `وضعیت سفارش به «${ORDER_STATUS_FA_LABELS[updated.status]}» تغییر یافت`,
      data: updated,
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getShopActionErrorMessage(error, "امکان تغییر وضعیت سفارش وجود نداشت");
    log.error("Admin update order status action failed", error, { orderId, status });
    return {
      success: false,
      message,
    };
  }
}
