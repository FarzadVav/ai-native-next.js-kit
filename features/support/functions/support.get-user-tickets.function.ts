"use server";

import { unstable_rethrow } from "next/navigation";

import { createLogger } from "@/services/logging/logging";
import { supportRepository } from "../support.repository";
import { getSupportActionErrorMessage } from "../support.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type { SupportTicketDTO } from "../support.types";

export async function getUserSupportTickets(): Promise<ServerFunctionResult<SupportTicketDTO[]>> {
  const log = createLogger("support", "user");

  try {
    const tickets = await supportRepository.listUserTickets();
    return {
      success: true,
      message: "تیکت‌های پشتیبانی با موفقیت دریافت شد",
      data: tickets,
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getSupportActionErrorMessage(
      error,
      "امکان بارگذاری تیکت‌های پشتیبانی شما وجود نداشت",
    );
    log.error("Get user support tickets action failed", error);
    return {
      success: false,
      message,
    };
  }
}
