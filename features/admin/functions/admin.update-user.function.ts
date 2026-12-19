"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";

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
    revalidatePath("/admin/settings");

    log.info("Update user action completed", { targetUserId: updated.id });
    return {
      success: true,
      message: `اطلاعات کاربر ${updated.name} با موفقیت به‌روزرسانی شد`,
      data: updated,
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getAdminActionErrorMessage(error, "امکان به‌روزرسانی کاربر وجود نداشت");
    log.error("Update user action failed", error, { targetUserId: input.id });
    return {
      success: false,
      message,
    };
  }
}
