"use server";

import { revalidatePath } from "next/cache";

import { userRepository } from "@/features/user/user.repository";
import { createLogger } from "@/services/logging/logging";
import { getAdminActionErrorMessage } from "../admin.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";

export async function deleteUser(userId: string): Promise<ServerFunctionResult> {
  const log = createLogger("admin", "admin");

  try {
    await userRepository.adminDeleteUser(userId);
    revalidatePath("/admin");
    revalidatePath("/admin/users");

    log.info("Delete user action completed", { targetUserId: userId });
    return {
      success: true,
      message: "User deleted successfully",
    };
  } catch (error) {
    const message = getAdminActionErrorMessage(error, "Could not delete user");
    log.error("Delete user action failed", error, { targetUserId: userId });
    return {
      success: false,
      message,
    };
  }
}
