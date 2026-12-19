"use server";

import { APIError } from "better-auth/api";

import { userRepository } from "../user.repository";
import { createLogger } from "@/services/logging/logging";
import type { ServerFunctionResult } from "@/shared/lib/types";

export async function logout(): Promise<ServerFunctionResult> {
  const log = createLogger("user", "authenticated");

  try {
    await userRepository.logout();

    log.info("Logout action completed");
    return {
      success: true,
      message: "با موفقیت از حساب کاربری خارج شدید",
    };
  } catch (error) {
    if (error instanceof APIError) {
      log.error("Logout failed with API error", error);
      return {
        success: false,
        message: error.message,
      };
    }

    log.error("Logout failed with unexpected error", error);
    return {
      success: false,
      message: "امکان خروج از حساب وجود نداشت. لطفاً دوباره تلاش کنید",
    };
  }
}
