"use server";

import { unstable_rethrow } from "next/navigation";

import { createLogger } from "@/services/logging/logging";
import { supportRepository } from "../support.repository";
import { getSupportActionErrorMessage } from "../support.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type { AdminSupportSummaryDTO } from "../support.types";

export async function getAdminSupportSummary(): Promise<
  ServerFunctionResult<AdminSupportSummaryDTO>
> {
  const log = createLogger("support", "admin");

  try {
    const summary = await supportRepository.getAdminTicketsSummary();
    return {
      success: true,
      message: "Support summary retrieved successfully",
      data: summary,
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getSupportActionErrorMessage(error, "Could not load support summary");
    log.error("Admin get support summary action failed", error);
    return {
      success: false,
      message,
    };
  }
}
