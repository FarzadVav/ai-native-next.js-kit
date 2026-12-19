"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";

import { createLogger } from "@/services/logging/logging";
import { supportRepository } from "@/features/support/support.repository";
import { getSupportActionErrorMessage } from "@/features/support/support.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type {
  AdminSupportTicketDTO,
  AnswerSupportTicketInput,
} from "@/features/support/support.types";

export async function answerSupportTicket(
  input: AnswerSupportTicketInput,
): Promise<ServerFunctionResult<AdminSupportTicketDTO>> {
  const log = createLogger("admin", "admin");

  try {
    const updated = await supportRepository.adminAnswerTicket(input);
    revalidatePath("/admin");
    revalidatePath("/admin/support");
    revalidatePath("/user");
    revalidatePath("/user/support");

    log.info("Admin answer support ticket action completed", { ticketId: updated.id });
    return {
      success: true,
      message: `پاسخ برای «${updated.title}» ارسال شد`,
      data: updated,
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getSupportActionErrorMessage(error, "امکان ارسال پاسخ وجود نداشت");
    log.error("Admin answer support ticket action failed", error);
    return {
      success: false,
      message,
    };
  }
}
