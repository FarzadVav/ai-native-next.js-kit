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
      message: "Support tickets retrieved successfully",
      data: tickets,
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getSupportActionErrorMessage(error, "Could not load your support tickets");
    log.error("Get user support tickets action failed", error);
    return {
      success: false,
      message,
    };
  }
}
