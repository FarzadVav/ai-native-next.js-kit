"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import * as v from "valibot";

import { createLogger } from "@/services/logging/logging";
import { userRepository } from "../user.repository";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type { UpdateUserKycInput, UserKycDTO } from "../user.types";

export async function updateUserProfile(
  input: UpdateUserKycInput,
): Promise<ServerFunctionResult<UserKycDTO>> {
  const log = createLogger("user", "user");

  try {
    const updated = await userRepository.updateUserKycProfile(input);
    revalidatePath("/user");
    revalidatePath("/admin");
    revalidatePath("/admin/users");
    revalidatePath("/admin/settings");

    return {
      success: true,
      message: "مشخصات حساب کاربری با موفقیت ذخیره شد.",
      data: updated,
    };
  } catch (error) {
    unstable_rethrow(error);
    const message =
      error instanceof v.ValiError
        ? (error.issues[0]?.message ?? "اطلاعات واردشده معتبر نیست.")
        : error instanceof Error && error.message.trim().length > 0
          ? error.message
          : "امکان ذخیره مشخصات وجود نداشت.";
    log.warn("Update user profile failed", { reason: message });
    return {
      success: false,
      message,
    };
  }
}
