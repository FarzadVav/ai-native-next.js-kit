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
      message: "Orders summary retrieved successfully",
      data: summary,
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getShopActionErrorMessage(error, "Could not load your orders summary");
    log.error("Get user orders summary action failed", error);
    return {
      success: false,
      message,
    };
  }
}
