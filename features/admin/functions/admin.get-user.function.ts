"use server";

import { unstable_rethrow } from "next/navigation";

import { userRepository } from "@/features/user/user.repository";
import type { AdminUserDTO } from "@/features/user/user.types";
import { createLogger } from "@/services/logging/logging";
import { getAdminActionErrorMessage } from "../admin.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";

export async function getUserById(
  userId: string,
): Promise<ServerFunctionResult<AdminUserDTO | null>> {
  const log = createLogger("admin", "admin");

  try {
    const userRecord = await userRepository.adminFindUserById(userId);

    log.debug("Fetched admin user by id", { targetUserId: userId, found: Boolean(userRecord) });
    return {
      success: true,
      message: userRecord ? "کاربر با موفقیت دریافت شد" : "کاربر یافت نشد",
      data: userRecord,
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getAdminActionErrorMessage(error, "امکان دریافت اطلاعات کاربر وجود نداشت");
    log.error("Failed to fetch admin user by id", error, { targetUserId: userId });
    return {
      success: false,
      message,
    };
  }
}
