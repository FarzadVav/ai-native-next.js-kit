"use server";

import { unstable_rethrow } from "next/navigation";

import { shopRepository } from "../shop.repository";
import { createLogger } from "@/services/logging/logging";
import { getShopActionErrorMessage } from "../shop.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type { UserOrdersSummaryDTO } from "../shop.types";

export async function getUserOrdersSummary(): Promise<ServerFunctionResult<UserOrdersSummaryDTO>> {
  const log = createLogger("shop", "user");

  try {
    const summary = await shopRepository.getUserOrdersSummary();
    return {
      success: true,
      message: "خلاصه سفارش‌ها با موفقیت دریافت شد",
      data: summary,
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getShopActionErrorMessage(error, "امکان بارگذاری خلاصه سفارش‌ها وجود نداشت");
    log.error("Get user orders summary action failed", error);
    return {
      success: false,
      message,
    };
  }
}
