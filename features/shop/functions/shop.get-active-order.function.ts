"use server";

import { unstable_rethrow } from "next/navigation";

import { shopRepository } from "../shop.repository";
import { createLogger } from "@/services/logging/logging";
import { getShopActionErrorMessage } from "../shop.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type { OrderDTO } from "../shop.types";

export async function getActiveQueueOrder(): Promise<ServerFunctionResult<OrderDTO | null>> {
  const log = createLogger("shop", "user");

  try {
    const activeOrder = await shopRepository.getActiveQueueOrder();
    return {
      success: true,
      message: activeOrder ? "سفارش فعال در صف یافت شد." : "سفارش فعالی وجود ندارد.",
      data: activeOrder,
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getShopActionErrorMessage(error, "امکان بررسی سفارش‌های فعال وجود نداشت");
    log.error("Get active queue order action failed", error);
    return {
      success: false,
      message,
    };
  }
}
