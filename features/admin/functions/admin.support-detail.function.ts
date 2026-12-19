"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";

import { createLogger } from "@/services/logging/logging";
import { supportRepository } from "@/features/support/support.repository";
import { getSupportActionErrorMessage } from "@/features/support/support.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type {
  SendSupportMessageInput,
  SupportTicketDTO,
  SupportTicketDetailDTO,
  SupportTicketMessageDTO,
} from "@/features/support/support.types";

export async function getAdminSupportTicketDetail(
  ticketId: string,
): Promise<ServerFunctionResult<SupportTicketDetailDTO | null>> {
  const log = createLogger("support", "admin");

  try {
    const detail = await supportRepository.adminGetTicketDetail(ticketId);
    return {
      success: true,
      message: detail ? "جزئیات تیکت دریافت شد." : "تیکت یافت نشد.",
      data: detail,
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getSupportActionErrorMessage(error, "امکان دریافت جزئیات تیکت وجود نداشت.");
    log.error("Admin get ticket detail failed", error, { ticketId });
    return {
      success: false,
      message,
    };
  }
}

export async function replyToAdminSupportTicket(
  input: SendSupportMessageInput,
): Promise<ServerFunctionResult<SupportTicketMessageDTO>> {
  const log = createLogger("support", "admin");

  try {
    const message = await supportRepository.adminReplyToTicket(input);
    revalidatePath("/admin");
    revalidatePath("/admin/support");
    revalidatePath(`/admin/support/${input.ticketId}`);
    revalidatePath("/user");
    revalidatePath("/user/support");
    revalidatePath(`/user/support/${input.ticketId}`);

    return {
      success: true,
      message: "پاسخ پشتیبانی با موفقیت ارسال شد.",
      data: message,
    };
  } catch (error) {
    unstable_rethrow(error);
    const errMsg = getSupportActionErrorMessage(error, "امکان ارسال پاسخ وجود نداشت.");
    log.error("Admin reply to ticket failed", error, { ticketId: input.ticketId });
    return {
      success: false,
      message: errMsg,
    };
  }
}

export async function closeAdminSupportTicket(
  ticketId: string,
): Promise<ServerFunctionResult<SupportTicketDTO>> {
  const log = createLogger("support", "admin");

  try {
    const updated = await supportRepository.adminCloseTicket(ticketId);
    revalidatePath("/admin");
    revalidatePath("/admin/support");
    revalidatePath(`/admin/support/${ticketId}`);
    revalidatePath("/user");
    revalidatePath("/user/support");
    revalidatePath(`/user/support/${ticketId}`);

    return {
      success: true,
      message: "تیکت با موفقیت بسته شد.",
      data: updated,
    };
  } catch (error) {
    unstable_rethrow(error);
    const errMsg = getSupportActionErrorMessage(error, "امکان بستن تیکت وجود نداشت.");
    log.error("Admin close ticket failed", error, { ticketId });
    return {
      success: false,
      message: errMsg,
    };
  }
}

export async function reopenAdminSupportTicket(
  ticketId: string,
): Promise<ServerFunctionResult<SupportTicketDTO>> {
  const log = createLogger("support", "admin");

  try {
    const updated = await supportRepository.adminReopenTicket(ticketId);
    revalidatePath("/admin");
    revalidatePath("/admin/support");
    revalidatePath(`/admin/support/${ticketId}`);
    revalidatePath("/user");
    revalidatePath("/user/support");
    revalidatePath(`/user/support/${ticketId}`);

    return {
      success: true,
      message: "تیکت مجدداً بازگشایی شد.",
      data: updated,
    };
  } catch (error) {
    unstable_rethrow(error);
    const errMsg = getSupportActionErrorMessage(error, "امکان بازگشایی تیکت وجود نداشت.");
    log.error("Admin reopen ticket failed", error, { ticketId });
    return {
      success: false,
      message: errMsg,
    };
  }
}
