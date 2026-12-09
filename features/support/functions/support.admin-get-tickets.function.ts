"use server";

import { unstable_rethrow } from "next/navigation";

import { createLogger } from "@/services/logging/logging";
import { supportRepository } from "../support.repository";
import { getSupportActionErrorMessage } from "../support.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type { AdminSupportTicketDTO } from "../support.types";

export async function getAdminSupportTickets(): Promise<
  ServerFunctionResult<AdminSupportTicketDTO[]>
> {
  const log = createLogger("support", "admin");

  try {
    const tickets = await supportRepository.listAllTickets();
    return {
      success: true,
      message: "Support tickets retrieved successfully",
      data: tickets,
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getSupportActionErrorMessage(error, "Could not load support tickets");
    log.error("Admin get support tickets action failed", error);
    return {
      success: false,
      message,
    };
  }
}
