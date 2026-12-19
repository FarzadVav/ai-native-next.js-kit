"use server";

import { unstable_rethrow } from "next/navigation";

import { createLogger } from "@/services/logging/logging";
import { shopRepository } from "@/features/shop/shop.repository";
import { getShopActionErrorMessage } from "@/features/shop/shop.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type { AdminOrderDTO } from "@/features/shop/shop.types";

export async function getAdminOrders(): Promise<ServerFunctionResult<AdminOrderDTO[]>> {
  const log = createLogger("admin", "admin");

  try {
    const orders = await shopRepository.adminListOrders();
    return {
      success: true,
      message: "سفارش‌ها با موفقیت دریافت شد",
      data: orders,
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getShopActionErrorMessage(error, "امکان بارگذاری سفارش‌ها وجود نداشت");
    log.error("Admin get orders action failed", error);
    return {
      success: false,
      message,
    };
  }
}
