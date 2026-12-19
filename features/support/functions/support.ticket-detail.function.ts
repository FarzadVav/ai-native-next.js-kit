"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";

import { createLogger } from "@/services/logging/logging";
import { supportRepository } from "../support.repository";
import { getSupportActionErrorMessage } from "../support.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type {
  SendSupportMessageInput,
  SupportTicketDetailDTO,
  SupportTicketMessageDTO,
} from "../support.types";

export async function getUserSupportTicketDetail(
  ticketId: string,
): Promise<ServerFunctionResult<SupportTicketDetailDTO | null>> {
  const log = createLogger("support", "user");

  try {
    const detail = await supportRepository.getTicketDetail(ticketId);
    return {
      success: true,
      message: detail ? "جزئیات تیکت دریافت شد." : "تیکت یافت نشد.",
      data: detail,
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getSupportActionErrorMessage(error, "امکان دریافت جزئیات تیکت وجود نداشت.");
    log.warn("Get user support ticket detail failed", { ticketId, reason: message });
    return {
      success: false,
      message,
    };
  }
}

export async function replyToUserSupportTicket(
  input: SendSupportMessageInput,
): Promise<ServerFunctionResult<SupportTicketMessageDTO>> {
  const log = createLogger("support", "user");

  try {
    const message = await supportRepository.replyToTicket(input);
    revalidatePath("/user");
    revalidatePath("/user/support");
    revalidatePath(`/user/support/${input.ticketId}`);
    revalidatePath("/admin");
    revalidatePath("/admin/support");
    revalidatePath(`/admin/support/${input.ticketId}`);

    return {
      success: true,
      message: "پیام شما ارسال شد.",
      data: message,
    };
  } catch (error) {
    unstable_rethrow(error);
    const errMsg = getSupportActionErrorMessage(error, "امکان ارسال پیام وجود نداشت.");
    log.warn("User support ticket reply failed", { ticketId: input.ticketId, reason: errMsg });
    return {
      success: false,
      message: errMsg,
    };
  }
}
