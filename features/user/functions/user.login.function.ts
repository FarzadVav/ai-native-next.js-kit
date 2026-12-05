"use server";

import { APIError } from "better-auth/api";

import { userRepository } from "../user.repository";
import type { ServerFunctionResult } from "@/shared/lib/types";

export async function login(phoneNumber: string, code: string): Promise<ServerFunctionResult> {
  try {
    const data = await userRepository.login(phoneNumber, code);

    if (!data.status) {
      return {
        success: false,
        message: `Failed to log in with ${phoneNumber}`,
      };
    }

    return {
      success: true,
      message: `Successfully logged in with ${phoneNumber}`,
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
      message: "Could not verify the code",
    };
  }
}
