"use server";

import { unstable_rethrow } from "next/navigation";

import { createLogger } from "@/services/logging/logging";
import { shopRepository } from "@/features/shop/shop.repository";
import { getShopActionErrorMessage } from "@/features/shop/shop.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type { AdminOrdersSummaryDTO } from "@/features/shop/shop.types";

export async function getAdminOrdersSummary(): Promise<
  ServerFunctionResult<AdminOrdersSummaryDTO>
> {
  const log = createLogger("admin", "admin");

  try {
    const summary = await shopRepository.adminGetOrdersSummary();
    return {
      success: true,
      message: "Orders summary retrieved successfully",
      data: summary,
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getShopActionErrorMessage(error, "Could not load orders summary");
    log.error("Admin get orders summary action failed", error);
    return {
      success: false,
      message,
    };
  }
}
