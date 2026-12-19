"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";

import { userRepository } from "@/features/user/user.repository";
import { createLogger } from "@/services/logging/logging";
import { getAdminActionErrorMessage } from "../admin.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type { AdminUserDTO, CreateAdminUserInput } from "@/features/user/user.types";

export async function createUser(
  input: CreateAdminUserInput,
): Promise<ServerFunctionResult<AdminUserDTO>> {
  const log = createLogger("admin", "admin");

  try {
    const created = await userRepository.adminCreateUser(input);
    revalidatePath("/admin");
    revalidatePath("/admin/users");
    revalidatePath("/admin/settings");

    log.info("Create user action completed", { targetUserId: created.id });
    return {
      success: true,
      message: `کاربر ${created.name} با موفقیت ایجاد شد`,
      data: created,
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getAdminActionErrorMessage(error, "امکان ایجاد کاربر وجود نداشت");
    log.error("Create user action failed", error);
    return {
      success: false,
      message,
    };
  }
}
