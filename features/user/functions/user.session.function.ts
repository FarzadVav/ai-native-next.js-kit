"use server";

import { APIError } from "better-auth";
import { UserDTO } from "../user.types";
import { userRepository } from "../user.repository";
import { ServerFunctionResult } from "@/shared/lib/types";

export const getSession = async (): Promise<ServerFunctionResult<UserDTO | null>> => {
  try {
    const session = await userRepository.getSession();

    return {
      data: session,
      success: true,
      message: "Session retrieved successfully",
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
      message: "Could not retrieve the session",
    };
  }
};
