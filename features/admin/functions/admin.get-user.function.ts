"use server";

import { unstable_rethrow } from "next/navigation";

import { adminRepository } from "../admin.repository";
import type { AdminUserDTO } from "../admin.types";
import { createLogger } from "@/services/logging/logging";
import { getAdminActionErrorMessage } from "../admin.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";

export async function getUserById(
  userId: string,
): Promise<ServerFunctionResult<AdminUserDTO | null>> {
  const log = createLogger("admin", "admin");

  try {
    const userRecord = await adminRepository.findUserById(userId);

    log.debug("Fetched admin user by id", { targetUserId: userId, found: Boolean(userRecord) });
    return {
      success: true,
      message: userRecord ? "User retrieved successfully" : "User not found",
      data: userRecord,
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getAdminActionErrorMessage(error, "Could not retrieve user");
    log.error("Failed to fetch admin user by id", error, { targetUserId: userId });
    return {
      success: false,
      message,
    };
  }
}
