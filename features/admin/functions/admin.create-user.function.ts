"use server";

import { revalidatePath } from "next/cache";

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

    log.info("Create user action completed", { targetUserId: created.id });
    return {
      success: true,
      message: `User ${created.name} created successfully`,
      data: created,
    };
  } catch (error) {
    const message = getAdminActionErrorMessage(error, "Could not create user");
    log.error("Create user action failed", error);
    return {
      success: false,
      message,
    };
  }
}
