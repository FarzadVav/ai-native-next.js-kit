"use server";

import { APIError } from "better-auth";
import { unstable_rethrow } from "next/navigation";

import { UserDTO } from "../user.types";
import { userRepository } from "../user.repository";
import { createLogger } from "@/services/logging/logging";
import { ServerFunctionResult } from "@/shared/lib/types";

export const getSession = async (): Promise<ServerFunctionResult<UserDTO | null>> => {
  try {
    const session = await userRepository.getSession();

    createLogger("user", session).debug("Session server function resolved");
    return {
      data: session,
      success: true,
      message: "نشست کاربری با موفقیت دریافت شد",
    };
  } catch (error) {
    unstable_rethrow(error);
    const log = createLogger("user", "anonymous");

    if (error instanceof APIError) {
      log.error("Session retrieval failed with API error", error);
      return {
        success: false,
        message: error.message,
      };
    }

    log.error("Session retrieval failed with unexpected error", error);
    return {
      success: false,
      message: "امکان دریافت نشست کاربری وجود نداشت",
    };
  }
};
