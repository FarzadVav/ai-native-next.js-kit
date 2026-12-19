import * as v from "valibot";
import { and, asc, count, desc, eq, sql } from "drizzle-orm";

import { db } from "@/services/db/db";
import { user } from "@/features/user/user.table";
import { order, payment } from "@/features/shop/shop.table";
import { createLogger, type AppLogger } from "@/services/logging/logging";
import { userRepository } from "@/features/user/user.repository";
import type { UserSession } from "@/features/user/user.types";
import { supportTicket, supportTicketMessage } from "./support.table";
import {
  AnswerSupportTicketSchema,
  CreateSupportTicketSchema,
  SendSupportMessageSchema,
  SupportTicketIdSchema,
} from "./support.schemas";
import type {
  AdminSupportSummaryDTO,
  AdminSupportTicketDTO,
  AnswerSupportTicketInput,
  CreateSupportTicketInput,
  SendSupportMessageInput,
  SupportTicketDTO,
  SupportTicketDetailDTO,
  SupportTicketLinkedOrderDTO,
  SupportTicketLinkedPaymentDTO,
  SupportTicketMessageDTO,
  UserSupportSummaryDTO,
} from "./support.types";

const supportTicketSelectColumns = {
  id: supportTicket.id,
  userId: supportTicket.userId,
  orderId: supportTicket.orderId,
  paymentId: supportTicket.paymentId,
  title: supportTicket.title,
  description: supportTicket.description,
  status: supportTicket.status,
  adminAnswer: supportTicket.adminAnswer,
  answeredAt: supportTicket.answeredAt,
  closedAt: supportTicket.closedAt,
  createdAt: supportTicket.createdAt,
  updatedAt: supportTicket.updatedAt,
};

const ticketUserSelectColumns = {
  id: user.id,
  name: user.name,
  phoneNumber: user.phoneNumber,
  email: user.email,
};

const linkedOrderSelectColumns = {
  id: order.id,
  productTitle: order.productTitle,
  amount: order.amount,
  currency: order.currency,
  status: order.status,
  starsAmount: order.starsAmount,
  telegramUsername: order.telegramUsername,
  createdAt: order.createdAt,
};

const linkedPaymentSelectColumns = {
  id: payment.id,
  amount: payment.amount,
  currency: payment.currency,
  status: payment.status,
  refId: payment.refId,
  authority: payment.authority,
  createdAt: payment.createdAt,
};

export interface ISupportRepository {
  createTicket(input: CreateSupportTicketInput): Promise<SupportTicketDTO>;
  listUserTickets(): Promise<SupportTicketDTO[]>;
  getUserTicketsSummary(): Promise<UserSupportSummaryDTO>;
  getTicketDetail(ticketId: string): Promise<SupportTicketDetailDTO | null>;
  replyToTicket(input: SendSupportMessageInput): Promise<SupportTicketMessageDTO>;

  // Admin support management
  adminListTickets(): Promise<AdminSupportTicketDTO[]>;
  adminGetTicketsSummary(): Promise<AdminSupportSummaryDTO>;
  adminGetTicketDetail(ticketId: string): Promise<SupportTicketDetailDTO | null>;
  adminAnswerTicket(input: AnswerSupportTicketInput): Promise<AdminSupportTicketDTO>;
  adminReplyToTicket(input: SendSupportMessageInput): Promise<SupportTicketMessageDTO>;
  adminCloseTicket(ticketId: string): Promise<SupportTicketDTO>;
  adminReopenTicket(ticketId: string): Promise<SupportTicketDTO>;
}

export class SupportRepository implements ISupportRepository {
  public async createTicket(input: CreateSupportTicketInput): Promise<SupportTicketDTO> {
    const session = await userRepository.verifySession();
    const log = createLogger("support", session.user);
    const parsed = v.parse(CreateSupportTicketSchema, input);

    const requestedOrderId = parsed.orderId && parsed.orderId.length > 0 ? parsed.orderId : null;
    const requestedPaymentId =
      parsed.paymentId && parsed.paymentId.length > 0 ? parsed.paymentId : null;

    let resolvedOrderId: string | null = null;
    let resolvedPaymentId: string | null = null;

    // Verify ownership of pinned order/payment so users cannot attach someone else's records
    if (requestedOrderId) {
      const [ownedOrder] = await db
        .select({ id: order.id, paymentId: order.paymentId })
        .from(order)
        .where(and(eq(order.id, requestedOrderId), eq(order.userId, session.user.id)))
        .limit(1);

      if (!ownedOrder) {
        throw new Error("سفارش انتخاب‌شده یافت نشد یا متعلق به حساب شما نیست.");
      }

      resolvedOrderId = ownedOrder.id;
      resolvedPaymentId = requestedPaymentId ?? ownedOrder.paymentId;
    }

    if (requestedPaymentId) {
      const [ownedPayment] = await db
        .select({ id: payment.id })
        .from(payment)
        .where(and(eq(payment.id, requestedPaymentId), eq(payment.userId, session.user.id)))
        .limit(1);

      if (!ownedPayment) {
        throw new Error("پرداخت انتخاب‌شده یافت نشد یا متعلق به حساب شما نیست.");
      }

      resolvedPaymentId = ownedPayment.id;
    }

    const created = await db.transaction(async (tx) => {
      const ticketId = crypto.randomUUID();

      const [ticketRow] = await tx
        .insert(supportTicket)
        .values({
          id: ticketId,
          userId: session.user.id,
          orderId: resolvedOrderId,
          paymentId: resolvedPaymentId,
          title: parsed.title,
          description: parsed.description,
          status: "open",
        })
        .returning(supportTicketSelectColumns);

      await tx.insert(supportTicketMessage).values({
        id: crypto.randomUUID(),
        ticketId,
        senderId: session.user.id,
        senderRole: "user",
        body: parsed.description,
      });

      return ticketRow;
    });

    log.info("User created support ticket", {
      ticketId: created.id,
      title: created.title,
      hasOrder: Boolean(created.orderId),
      hasPayment: Boolean(created.paymentId),
    });
    return created;
  }

  public async listUserTickets(): Promise<SupportTicketDTO[]> {
    const session = await userRepository.verifySession();
    const log = createLogger("support", session.user);

    const records = await db
      .select({
        ticket: supportTicketSelectColumns,
        order: linkedOrderSelectColumns,
        payment: linkedPaymentSelectColumns,
      })
      .from(supportTicket)
      .leftJoin(order, eq(supportTicket.orderId, order.id))
      .leftJoin(payment, eq(supportTicket.paymentId, payment.id))
      .where(eq(supportTicket.userId, session.user.id))
      .orderBy(desc(supportTicket.updatedAt), desc(supportTicket.createdAt));

    log.debug("Listed user support tickets", { count: records.length });
    return records.map((row) => ({
      ...row.ticket,
      order: row.order?.id ? (row.order as SupportTicketLinkedOrderDTO) : null,
      payment: row.payment?.id ? (row.payment as SupportTicketLinkedPaymentDTO) : null,
    }));
  }

  public async getUserTicketsSummary(): Promise<UserSupportSummaryDTO> {
    const session = await userRepository.verifySession();
    const log = createLogger("support", session.user);

    const [countsRow] = await db
      .select({
        totalTickets: count(),
        openTickets: sql<number>`count(*) filter (where ${supportTicket.status} = 'open')::int`,
        answeredTickets: sql<number>`count(*) filter (where ${supportTicket.status} = 'answered')::int`,
        closedTickets: sql<number>`count(*) filter (where ${supportTicket.status} = 'closed')::int`,
      })
      .from(supportTicket)
      .where(eq(supportTicket.userId, session.user.id));

    const [latestTicket] = await db
      .select(supportTicketSelectColumns)
      .from(supportTicket)
      .where(eq(supportTicket.userId, session.user.id))
      .orderBy(desc(supportTicket.createdAt))
      .limit(1);

    const summary: UserSupportSummaryDTO = {
      totalTickets: Number(countsRow?.totalTickets ?? 0),
      openTickets: Number(countsRow?.openTickets ?? 0),
      answeredTickets: Number(countsRow?.answeredTickets ?? 0),
      closedTickets: Number(countsRow?.closedTickets ?? 0),
      latestTicket: latestTicket ?? null,
    };

    log.debug("Retrieved user support summary", { totalTickets: summary.totalTickets });
    return summary;
  }

  public async getTicketDetail(ticketId: string): Promise<SupportTicketDetailDTO | null> {
    const session = await userRepository.verifySession();
    const parsedId = v.parse(SupportTicketIdSchema, ticketId);

    const detail = await this.loadTicketDetail(parsedId);
    if (!detail) {
      return null;
    }

    if (detail.userId !== session.user.id && session.user.role !== "admin") {
      createLogger("support", session.user).warn("Unauthorized ticket detail access", {
        ticketId: parsedId,
      });
      throw new Error("شما دسترسی مشاهده این تیکت را ندارید.");
    }

    return detail;
  }

  public async replyToTicket(input: SendSupportMessageInput): Promise<SupportTicketMessageDTO> {
    const session = await userRepository.verifySession();
    const log = createLogger("support", session.user);
    const parsed = v.parse(SendSupportMessageSchema, input);

    const [existing] = await db
      .select({
        id: supportTicket.id,
        userId: supportTicket.userId,
        status: supportTicket.status,
      })
      .from(supportTicket)
      .where(eq(supportTicket.id, parsed.ticketId))
      .limit(1);

    if (!existing) {
      throw new Error("تیکت پشتیبانی یافت نشد.");
    }

    if (existing.userId !== session.user.id && session.user.role !== "admin") {
      log.warn("Unauthorized ticket reply attempt", { ticketId: parsed.ticketId });
      throw new Error("شما دسترسی ارسال پیام در این تیکت را ندارید.");
    }

    if (existing.status === "closed") {
      throw new Error("این تیکت بسته شده است و امکان ارسال پیام جدید وجود ندارد.");
    }

    const message = await this.insertMessageAndUpdateTicket({
      ticketId: existing.id,
      senderId: session.user.id,
      senderName: session.user.name,
      senderRole: "user",
      body: parsed.body,
    });

    log.info("User replied to support ticket", { ticketId: existing.id, messageId: message.id });
    return message;
  }

  public async adminListTickets(): Promise<AdminSupportTicketDTO[]> {
    const { log } = await this.requireAdminContext();

    const rows = await db
      .select({
        ticket: supportTicketSelectColumns,
        user: ticketUserSelectColumns,
        order: linkedOrderSelectColumns,
        payment: linkedPaymentSelectColumns,
      })
      .from(supportTicket)
      .innerJoin(user, eq(supportTicket.userId, user.id))
      .leftJoin(order, eq(supportTicket.orderId, order.id))
      .leftJoin(payment, eq(supportTicket.paymentId, payment.id))
      .orderBy(asc(supportTicket.status), desc(supportTicket.updatedAt));

    log.debug("Admin listed all support tickets", { count: rows.length });
    return rows.map((row) => ({
      ...row.ticket,
      user: row.user,
      order: row.order?.id ? (row.order as SupportTicketLinkedOrderDTO) : null,
      payment: row.payment?.id ? (row.payment as SupportTicketLinkedPaymentDTO) : null,
    }));
  }

  public async adminGetTicketsSummary(): Promise<AdminSupportSummaryDTO> {
    const { log } = await this.requireAdminContext();

    const [countsRow] = await db
      .select({
        totalTickets: count(),
        openTickets: sql<number>`count(*) filter (where ${supportTicket.status} = 'open')::int`,
        answeredTickets: sql<number>`count(*) filter (where ${supportTicket.status} = 'answered')::int`,
        closedTickets: sql<number>`count(*) filter (where ${supportTicket.status} = 'closed')::int`,
      })
      .from(supportTicket);

    const summary: AdminSupportSummaryDTO = {
      totalTickets: Number(countsRow?.totalTickets ?? 0),
      openTickets: Number(countsRow?.openTickets ?? 0),
      answeredTickets: Number(countsRow?.answeredTickets ?? 0),
      closedTickets: Number(countsRow?.closedTickets ?? 0),
    };

    log.debug("Admin retrieved support summary", summary);
    return summary;
  }

  public async adminGetTicketDetail(ticketId: string): Promise<SupportTicketDetailDTO | null> {
    await this.requireAdminContext();
    const parsedId = v.parse(SupportTicketIdSchema, ticketId);
    return this.loadTicketDetail(parsedId);
  }

  public async adminAnswerTicket(input: AnswerSupportTicketInput): Promise<AdminSupportTicketDTO> {
    const { session, log } = await this.requireAdminContext();
    const parsed = v.parse(AnswerSupportTicketSchema, input);

    const updated = await db.transaction(async (tx) => {
      const [ticketRow] = await tx
        .update(supportTicket)
        .set({
          adminAnswer: parsed.answer,
          status: "answered",
          answeredById: session.user.id,
          answeredAt: new Date(),
        })
        .where(eq(supportTicket.id, parsed.ticketId))
        .returning(supportTicketSelectColumns);

      if (!ticketRow) {
        return null;
      }

      await tx.insert(supportTicketMessage).values({
        id: crypto.randomUUID(),
        ticketId: ticketRow.id,
        senderId: session.user.id,
        senderRole: "admin",
        body: parsed.answer,
      });

      return ticketRow;
    });

    if (!updated) {
      log.warn("Admin answer target support ticket not found", { ticketId: parsed.ticketId });
      throw new Error("تیکت پشتیبانی یافت نشد.");
    }

    const [ticketUser] = await db
      .select(ticketUserSelectColumns)
      .from(user)
      .where(eq(user.id, updated.userId))
      .limit(1);

    if (!ticketUser) {
      throw new Error("مالک تیکت یافت نشد.");
    }

    log.info("Admin answered support ticket", { ticketId: updated.id });
    return {
      ...updated,
      user: ticketUser,
    };
  }

  public async adminReplyToTicket(
    input: SendSupportMessageInput,
  ): Promise<SupportTicketMessageDTO> {
    const { session, log } = await this.requireAdminContext();
    const parsed = v.parse(SendSupportMessageSchema, input);

    const [existing] = await db
      .select({ id: supportTicket.id, status: supportTicket.status })
      .from(supportTicket)
      .where(eq(supportTicket.id, parsed.ticketId))
      .limit(1);

    if (!existing) {
      throw new Error("تیکت پشتیبانی یافت نشد.");
    }

    if (existing.status === "closed") {
      throw new Error("تیکت بسته شده است. برای ارسال پاسخ ابتدا تیکت را بازگشایی کنید.");
    }

    const message = await this.insertMessageAndUpdateTicket({
      ticketId: existing.id,
      senderId: session.user.id,
      senderName: session.user.name,
      senderRole: "admin",
      body: parsed.body,
    });

    log.info("Admin replied to support ticket", { ticketId: existing.id, messageId: message.id });
    return message;
  }

  public async adminCloseTicket(ticketId: string): Promise<SupportTicketDTO> {
    const { session, log } = await this.requireAdminContext();
    const parsedId = v.parse(SupportTicketIdSchema, ticketId);

    const [updated] = await db
      .update(supportTicket)
      .set({
        status: "closed",
        closedById: session.user.id,
        closedAt: new Date(),
      })
      .where(eq(supportTicket.id, parsedId))
      .returning(supportTicketSelectColumns);

    if (!updated) {
      log.warn("Admin close target support ticket not found", { ticketId: parsedId });
      throw new Error("تیکت پشتیبانی یافت نشد.");
    }

    log.info("Admin closed support ticket", { ticketId: updated.id });
    return updated;
  }

  public async adminReopenTicket(ticketId: string): Promise<SupportTicketDTO> {
    const { log } = await this.requireAdminContext();
    const parsedId = v.parse(SupportTicketIdSchema, ticketId);

    const [updated] = await db
      .update(supportTicket)
      .set({
        status: "open",
        closedById: null,
        closedAt: null,
      })
      .where(eq(supportTicket.id, parsedId))
      .returning(supportTicketSelectColumns);

    if (!updated) {
      log.warn("Admin reopen target support ticket not found", { ticketId: parsedId });
      throw new Error("تیکت پشتیبانی یافت نشد.");
    }

    log.info("Admin reopened support ticket", { ticketId: updated.id });
    return updated;
  }

  private async insertMessageAndUpdateTicket(params: {
    ticketId: string;
    senderId: string;
    senderName: string;
    senderRole: "user" | "admin";
    body: string;
  }): Promise<SupportTicketMessageDTO> {
    const now = new Date();

    const created = await db.transaction(async (tx) => {
      const [messageRow] = await tx
        .insert(supportTicketMessage)
        .values({
          id: crypto.randomUUID(),
          ticketId: params.ticketId,
          senderId: params.senderId,
          senderRole: params.senderRole,
          body: params.body,
        })
        .returning({
          id: supportTicketMessage.id,
          ticketId: supportTicketMessage.ticketId,
          senderId: supportTicketMessage.senderId,
          senderRole: supportTicketMessage.senderRole,
          body: supportTicketMessage.body,
          createdAt: supportTicketMessage.createdAt,
        });

      if (params.senderRole === "admin") {
        await tx
          .update(supportTicket)
          .set({
            status: "answered",
            adminAnswer: params.body,
            answeredById: params.senderId,
            answeredAt: now,
          })
          .where(eq(supportTicket.id, params.ticketId));
      } else {
        await tx
          .update(supportTicket)
          .set({ status: "open" })
          .where(eq(supportTicket.id, params.ticketId));
      }

      return messageRow;
    });

    return {
      ...created,
      senderName: params.senderName,
    };
  }

  private async loadTicketDetail(ticketId: string): Promise<SupportTicketDetailDTO | null> {
    const [row] = await db
      .select({
        ticket: supportTicketSelectColumns,
        user: ticketUserSelectColumns,
        order: linkedOrderSelectColumns,
        payment: linkedPaymentSelectColumns,
      })
      .from(supportTicket)
      .innerJoin(user, eq(supportTicket.userId, user.id))
      .leftJoin(order, eq(supportTicket.orderId, order.id))
      .leftJoin(payment, eq(supportTicket.paymentId, payment.id))
      .where(eq(supportTicket.id, ticketId))
      .limit(1);

    if (!row) {
      return null;
    }

    const messageRows = await db
      .select({
        id: supportTicketMessage.id,
        ticketId: supportTicketMessage.ticketId,
        senderId: supportTicketMessage.senderId,
        senderName: user.name,
        senderRole: supportTicketMessage.senderRole,
        body: supportTicketMessage.body,
        createdAt: supportTicketMessage.createdAt,
      })
      .from(supportTicketMessage)
      .leftJoin(user, eq(supportTicketMessage.senderId, user.id))
      .where(eq(supportTicketMessage.ticketId, ticketId))
      .orderBy(asc(supportTicketMessage.createdAt));

    const messages: SupportTicketMessageDTO[] = [...messageRows];

    // Backward compatibility for legacy tickets created before support_ticket_message existed
    if (messages.length === 0) {
      messages.push({
        id: `legacy-desc-${row.ticket.id}`,
        ticketId: row.ticket.id,
        senderId: row.user.id,
        senderName: row.user.name,
        senderRole: "user",
        body: row.ticket.description,
        createdAt: row.ticket.createdAt,
      });

      if (row.ticket.adminAnswer) {
        messages.push({
          id: `legacy-ans-${row.ticket.id}`,
          ticketId: row.ticket.id,
          senderId: null,
          senderName: "پشتیبانی",
          senderRole: "admin",
          body: row.ticket.adminAnswer,
          createdAt: row.ticket.answeredAt ?? row.ticket.updatedAt,
        });
      }
    }

    return {
      ...row.ticket,
      user: row.user,
      order: row.order?.id ? (row.order as SupportTicketLinkedOrderDTO) : null,
      payment: row.payment?.id ? (row.payment as SupportTicketLinkedPaymentDTO) : null,
      messages,
    };
  }

  private async requireAdminContext(): Promise<{ session: UserSession; log: AppLogger }> {
    const session = await userRepository.requireAdmin();
    return {
      session,
      log: createLogger("support", session.user),
    };
  }
}

export const supportRepository = new SupportRepository();
