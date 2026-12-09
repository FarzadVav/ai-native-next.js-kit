"use server";

import { revalidatePath } from "next/cache";

import { adminRepository } from "../admin.repository";
import { createLogger } from "@/services/logging/logging";
import { getAdminActionErrorMessage } from "../admin.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type { AdminUserDTO, AdminUserRole } from "../admin.types";

export async function updateUserRole(
  userId: string,
  role: AdminUserRole,
): Promise<ServerFunctionResult<AdminUserDTO>> {
  const log = createLogger("admin", "admin");

  try {
    const updated = await adminRepository.updateUserRole(userId, role);
    revalidatePath("/admin");
    revalidatePath("/admin/users");

    log.info("Update user role action completed", {
      targetUserId: updated.id,
      role: updated.role,
    });
    return {
      success: true,
      message: `Updated ${updated.name}'s role to ${updated.role}`,
      data: updated,
    };
  } catch (error) {
    const message = getAdminActionErrorMessage(error, "Could not update user role");
    log.error("Update user role action failed", error, { targetUserId: userId, role });
    return {
      success: false,
      message,
    };
  }
}
