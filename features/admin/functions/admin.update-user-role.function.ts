"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";

import { userRepository } from "@/features/user/user.repository";
import { createLogger } from "@/services/logging/logging";
import { getAdminActionErrorMessage } from "../admin.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type { AdminUserDTO, AdminUserRole } from "@/features/user/user.types";

export async function updateUserRole(
  userId: string,
  role: AdminUserRole,
): Promise<ServerFunctionResult<AdminUserDTO>> {
  const log = createLogger("admin", "admin");

  try {
    const updated = await userRepository.adminUpdateUserRole(userId, role);
    revalidatePath("/admin");
    revalidatePath("/admin/users");
    revalidatePath("/admin/settings");

    log.info("Update user role action completed", {
      targetUserId: updated.id,
      role: updated.role,
    });
    const roleLabel = updated.role === "admin" ? "مدیر" : "کاربر";
    return {
      success: true,
      message: `نقش ${updated.name} به «${roleLabel}» تغییر یافت`,
      data: updated,
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getAdminActionErrorMessage(error, "امکان تغییر نقش کاربر وجود نداشت");
    log.error("Update user role action failed", error, { targetUserId: userId, role });
    return {
      success: false,
      message,
    };
  }
}
