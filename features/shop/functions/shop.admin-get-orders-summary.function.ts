"use server";

import { unstable_rethrow } from "next/navigation";

import { shopRepository } from "../shop.repository";
import { createLogger } from "@/services/logging/logging";
import { getShopActionErrorMessage } from "../shop.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type { AdminOrdersSummaryDTO } from "../shop.types";

export async function getAdminOrdersSummary(): Promise<
  ServerFunctionResult<AdminOrdersSummaryDTO>
> {
  const log = createLogger("shop", "admin");

  try {
    const summary = await shopRepository.getAdminOrdersSummary();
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
