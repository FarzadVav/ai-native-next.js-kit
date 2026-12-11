"use server";

import { unstable_rethrow } from "next/navigation";

import { createLogger } from "@/services/logging/logging";
import { supportRepository } from "@/features/support/support.repository";
import { getSupportActionErrorMessage } from "@/features/support/support.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type { AdminSupportTicketDTO } from "@/features/support/support.types";

export async function getAdminSupportTickets(): Promise<
  ServerFunctionResult<AdminSupportTicketDTO[]>
> {
  const log = createLogger("admin", "admin");

  try {
    const tickets = await supportRepository.adminListTickets();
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
