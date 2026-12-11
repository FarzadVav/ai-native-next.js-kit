"use server";

import { unstable_rethrow } from "next/navigation";

import { userRepository } from "@/features/user/user.repository";
import { createLogger } from "@/services/logging/logging";
import { getAdminActionErrorMessage } from "../admin.helpers";
import type { AdminUsersSummaryDTO } from "@/features/user/user.types";
import type { ServerFunctionResult } from "@/shared/lib/types";

export async function getUsersSummary(): Promise<ServerFunctionResult<AdminUsersSummaryDTO>> {
  const log = createLogger("admin", "admin");

  try {
    const summary = await userRepository.adminGetUsersSummary();

    log.debug("Fetched admin users summary", summary);
    return {
      success: true,
      message: "Users summary retrieved successfully",
      data: summary,
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getAdminActionErrorMessage(error, "Could not retrieve users summary");
    log.error("Failed to fetch admin users summary", error);
    return {
      success: false,
      message,
    };
  }
}
