"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";

import { createLogger } from "@/services/logging/logging";
import { supportRepository } from "../support.repository";
import { getSupportActionErrorMessage } from "../support.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type { CreateSupportTicketInput, SupportTicketDTO } from "../support.types";

export async function createSupportTicket(
  input: CreateSupportTicketInput,
): Promise<ServerFunctionResult<SupportTicketDTO>> {
  const log = createLogger("support", "user");

  try {
    const created = await supportRepository.createTicket(input);
    revalidatePath("/user");
    revalidatePath("/user/support");
    revalidatePath("/admin");
    revalidatePath("/admin/support");

    log.info("Create support ticket action completed", { ticketId: created.id });
    return {
      success: true,
      message: "Support ticket submitted successfully",
      data: created,
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getSupportActionErrorMessage(error, "Could not submit support ticket");
    log.error("Create support ticket action failed", error);
    return {
      success: false,
      message,
    };
  }
}
