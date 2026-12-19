"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";

import { createLogger } from "@/services/logging/logging";
import { userRepository } from "@/features/user/user.repository";
import { getAdminActionErrorMessage } from "../admin.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type { AdminUserDTO } from "@/features/user/user.types";

export async function getCustomers(): Promise<ServerFunctionResult<AdminUserDTO[]>> {
  const log = createLogger("admin", "admin");

  try {
    const customers = await userRepository.adminListCustomers();
    return {
      success: true,
      message: "لیست مشتریان دریافت شد.",
      data: customers,
    };
  } catch (error) {
    unstable_rethrow(error);
    log.error("Get customers action failed", error);
    return {
      success: false,
      message: getAdminActionErrorMessage(error, "امکان دریافت لیست مشتریان وجود نداشت."),
    };
  }
}

export async function getAdmins(): Promise<ServerFunctionResult<AdminUserDTO[]>> {
  const log = createLogger("admin", "admin");

  try {
    const admins = await userRepository.adminListAdmins();
    return {
      success: true,
      message: "لیست مدیران دریافت شد.",
      data: admins,
    };
  } catch (error) {
    unstable_rethrow(error);
    log.error("Get admins action failed", error);
    return {
      success: false,
      message: getAdminActionErrorMessage(error, "امکان دریافت لیست مدیران وجود نداشت."),
    };
  }
}

export async function setUserBlocked(
  userId: string,
  isBlocked: boolean,
): Promise<ServerFunctionResult<AdminUserDTO>> {
  const log = createLogger("admin", "admin");

  try {
    const updated = await userRepository.adminSetUserBlocked(userId, isBlocked);
    revalidatePath("/admin");
    revalidatePath("/admin/users");
    revalidatePath("/admin/settings");

    log.info("Set user blocked action completed", {
      targetUserId: updated.id,
      isBlocked: updated.isBlocked,
    });
    return {
      success: true,
      message: updated.isBlocked
        ? `حساب ${updated.name} مسدود شد و نشست‌های فعال او لغو شدند.`
        : `مسدودیت حساب ${updated.name} برطرف شد.`,
      data: updated,
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getAdminActionErrorMessage(error, "امکان تغییر وضعیت مسدودیت وجود نداشت.");
    log.error("Set user blocked action failed", error, { targetUserId: userId, isBlocked });
    return {
      success: false,
      message,
    };
  }
}
