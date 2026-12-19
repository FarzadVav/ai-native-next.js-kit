"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";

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
    revalidatePath("/admin/settings");

    log.info("Delete user action completed", { targetUserId: userId });
    return {
      success: true,
      message: "کاربر با موفقیت حذف شد",
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getAdminActionErrorMessage(error, "امکان حذف کاربر وجود نداشت");
    log.error("Delete user action failed", error, { targetUserId: userId });
    return {
      success: false,
      message,
    };
  }
}
