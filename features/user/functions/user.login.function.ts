"use server";

import { APIError } from "better-auth/api";

import { userRepository } from "../user.repository";
import { createLogger } from "@/services/logging/logging";
import type { ServerFunctionResult } from "@/shared/lib/types";

export async function login(phoneNumber: string, code: string): Promise<ServerFunctionResult> {
  const log = createLogger("user", phoneNumber);

  try {
    const data = await userRepository.login(phoneNumber, code);

    if (!data.status) {
      log.warn("Login failed: verification status was false");
      return {
        success: false,
        message: `ورود با شماره ${phoneNumber} ناموفق بود`,
      };
    }

    log.info("User logged in successfully");
    return {
      success: true,
      message: `با شماره ${phoneNumber} با موفقیت وارد شدید`,
    };
  } catch (error) {
    if (error instanceof APIError) {
      log.error("Login failed with API error", error);
      return {
        success: false,
        message: error.message,
      };
    }

    log.error("Login failed with unexpected error", error);
    return {
      success: false,
      message: "امکان تایید کد وجود نداشت",
    };
  }
}
