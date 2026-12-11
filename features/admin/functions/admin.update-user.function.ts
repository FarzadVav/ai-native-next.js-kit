"use server";

import { revalidatePath } from "next/cache";

import { userRepository } from "@/features/user/user.repository";
import { createLogger } from "@/services/logging/logging";
import { getAdminActionErrorMessage } from "../admin.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type { AdminUserDTO, UpdateAdminUserInput } from "@/features/user/user.types";

export async function updateUser(
  input: UpdateAdminUserInput,
): Promise<ServerFunctionResult<AdminUserDTO>> {
  const log = createLogger("admin", "admin");

  try {
    const updated = await userRepository.adminUpdateUser(input);
    revalidatePath("/admin");
    revalidatePath("/admin/users");
    revalidatePath("/admin/users/new");

    log.info("Update user action completed", { targetUserId: updated.id });
    return {
      success: true,
      message: `User ${updated.name} updated successfully`,
      data: updated,
    };
  } catch (error) {
    const message = getAdminActionErrorMessage(error, "Could not update user");
    log.error("Update user action failed", error, { targetUserId: input.id });
    return {
      success: false,
      message,
    };
  }
}
