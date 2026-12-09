"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";

import { createLogger } from "@/services/logging/logging";
import { supportRepository } from "../support.repository";
import { getSupportActionErrorMessage } from "../support.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type { AdminSupportTicketDTO, AnswerSupportTicketInput } from "../support.types";

export async function answerSupportTicket(
  input: AnswerSupportTicketInput,
): Promise<ServerFunctionResult<AdminSupportTicketDTO>> {
  const log = createLogger("support", "admin");

  try {
    const updated = await supportRepository.answerTicket(input);
    revalidatePath("/admin");
    revalidatePath("/admin/support");
    revalidatePath("/user");
    revalidatePath("/user/support");

    log.info("Admin answer support ticket action completed", { ticketId: updated.id });
    return {
      success: true,
      message: `Answer sent for "${updated.title}"`,
      data: updated,
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getSupportActionErrorMessage(error, "Could not send answer");
    log.error("Admin answer support ticket action failed", error);
    return {
      success: false,
      message,
    };
  }
}
