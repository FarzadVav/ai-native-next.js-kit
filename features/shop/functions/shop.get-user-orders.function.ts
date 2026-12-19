"use server";

import { unstable_rethrow } from "next/navigation";

import { shopRepository } from "../shop.repository";
import { createLogger } from "@/services/logging/logging";
import { getShopActionErrorMessage } from "../shop.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type { OrderDTO } from "../shop.types";

export async function getUserOrders(): Promise<ServerFunctionResult<OrderDTO[]>> {
  const log = createLogger("shop", "user");

  try {
    const orders = await shopRepository.listUserOrders();
    return {
      success: true,
      message: "سفارش‌ها با موفقیت دریافت شد",
      data: orders,
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getShopActionErrorMessage(error, "امکان بارگذاری سفارش‌های شما وجود نداشت");
    log.error("Get user orders action failed", error);
    return {
      success: false,
      message,
    };
  }
}
