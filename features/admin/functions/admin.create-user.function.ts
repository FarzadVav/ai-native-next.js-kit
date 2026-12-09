"use server";

import { revalidatePath } from "next/cache";

import { adminRepository } from "../admin.repository";
import { createLogger } from "@/services/logging/logging";
import { getAdminActionErrorMessage } from "../admin.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type { AdminUserDTO, CreateAdminUserInput } from "../admin.types";

export async function createUser(
  input: CreateAdminUserInput,
): Promise<ServerFunctionResult<AdminUserDTO>> {
  const log = createLogger("admin", "admin");

  try {
    const created = await adminRepository.createUser(input);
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
