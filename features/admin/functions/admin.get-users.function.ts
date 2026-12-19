"use server";

import { unstable_rethrow } from "next/navigation";

import { userRepository } from "@/features/user/user.repository";
import type { AdminUserDTO } from "@/features/user/user.types";
import { createLogger } from "@/services/logging/logging";
import { getAdminActionErrorMessage } from "../admin.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";

export async function getUsers(): Promise<ServerFunctionResult<AdminUserDTO[]>> {
  const log = createLogger("admin", "admin");

  try {
    const users = await userRepository.adminListUsers();

    log.debug("Fetched admin users list", { count: users.length });
    return {
      success: true,
      message: "لیست کاربران با موفقیت دریافت شد",
      data: users,
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getAdminActionErrorMessage(error, "امکان دریافت لیست کاربران وجود نداشت");
    log.error("Failed to fetch admin users list", error);
    return {
      success: false,
      message,
    };
  }
}
