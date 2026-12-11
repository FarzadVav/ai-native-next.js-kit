"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";

import { createLogger } from "@/services/logging/logging";
import { shopRepository } from "@/features/shop/shop.repository";
import { getShopActionErrorMessage } from "@/features/shop/shop.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type { AdminOrderDTO, OrderStatus } from "@/features/shop/shop.types";

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
): Promise<ServerFunctionResult<AdminOrderDTO>> {
  const log = createLogger("admin", "admin");

  try {
    const updated = await shopRepository.adminUpdateOrderStatus(orderId, status);
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath("/user");
    revalidatePath("/user/orders");

    log.info("Admin update order status action completed", {
      orderId: updated.id,
      status: updated.status,
    });
    return {
      success: true,
      message: `Order status updated to ${updated.status}`,
      data: updated,
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getShopActionErrorMessage(error, "Could not update order status");
    log.error("Admin update order status action failed", error, { orderId, status });
    return {
      success: false,
      message,
    };
  }
}
