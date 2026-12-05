"use server";

import { APIError } from "better-auth/api";

import { userRepository } from "../user.repository";
import type { ServerFunctionResult } from "@/shared/lib/types";

export async function logout(): Promise<ServerFunctionResult> {
  try {
    await userRepository.logout();

    return {
      success: true,
      message: "You have been logged out successfully",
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
      message: "Could not log out, Please try again",
    };
  }
}
