"use server";

import { unstable_rethrow } from "next/navigation";

import { createLogger } from "@/services/logging/logging";
import { supportRepository } from "../support.repository";
import { getSupportActionErrorMessage } from "../support.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type { UserSupportSummaryDTO } from "../support.types";

export async function getUserSupportSummary(): Promise<
  ServerFunctionResult<UserSupportSummaryDTO>
> {
  const log = createLogger("support", "user");

  try {
    const summary = await supportRepository.getUserTicketsSummary();
    return {
      success: true,
      message: "Support summary retrieved successfully",
      data: summary,
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getSupportActionErrorMessage(error, "Could not load support summary");
    log.error("Get user support summary action failed", error);
    return {
      success: false,
      message,
    };
  }
}
