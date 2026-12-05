"use server";

import { APIError } from "better-auth/api";

import { userRepository } from "../user.repository";
import type { ServerFunctionResult } from "@/shared/lib/types";

export async function sendOTPCode(phoneNumber: string): Promise<ServerFunctionResult> {
  try {
    const data = await userRepository.sendOTPCode(phoneNumber);

    return {
      success: true,
      message: data.message ?? `A verification code was sent to ${phoneNumber}`,
    };
  } catch (error) {
    if (error instanceof APIError) {
      return {
        success: false,
        message: error.message,
      };
    }

    return {
      success: false,
      message: "Could not send the verification code",
    };
  }
}
