"use server";

import { APIError } from "better-auth/api";

import { userRepository } from "../user.repository";
import { createLogger } from "@/services/logging/logging";
import type { ServerFunctionResult } from "@/shared/lib/types";

export async function sendOTPCode(
  phoneNumber: string,
): Promise<ServerFunctionResult<{ devOtpCode?: string }>> {
  const log = createLogger("user", phoneNumber);

  try {
    const data = await userRepository.sendOTPCode(phoneNumber);

    log.info("Send OTP action completed");
    return {
      success: true,
      message: `کد تایید به شماره ${phoneNumber} ارسال شد`,
      ...(data.devOtpCode ? { data: { devOtpCode: data.devOtpCode } } : {}),
    };
  } catch (error) {
    if (error instanceof APIError) {
      log.error("Send OTP failed with API error", error);
      return {
        success: false,
        message: error.message,
      };
    }

    log.error("Send OTP failed with unexpected error", error);
    return {
      success: false,
      message: "امکان ارسال کد تایید وجود نداشت",
    };
  }
}
