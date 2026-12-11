import * as v from "valibot";
import { asc, count, desc, eq, sql } from "drizzle-orm";

import { db } from "@/services/db/db";
import { user } from "@/features/user/user.table";
import { createLogger, type AppLogger } from "@/services/logging/logging";
import { userRepository } from "@/features/user/user.repository";
import type { UserSession } from "@/features/user/user.types";
import { supportTicket } from "./support.table";
import { AnswerSupportTicketSchema, CreateSupportTicketSchema } from "./support.schemas";
import type {
  AdminSupportSummaryDTO,
  AdminSupportTicketDTO,
  AnswerSupportTicketInput,
  CreateSupportTicketInput,
  SupportTicketDTO,
  UserSupportSummaryDTO,
} from "./support.types";

const supportTicketSelectColumns = {
  id: supportTicket.id,
  userId: supportTicket.userId,
  title: supportTicket.title,
  description: supportTicket.description,
  status: supportTicket.status,
  adminAnswer: supportTicket.adminAnswer,
  answeredAt: supportTicket.answeredAt,
  createdAt: supportTicket.createdAt,
  updatedAt: supportTicket.updatedAt,
};

const ticketUserSelectColumns = {
  id: user.id,
  name: user.name,
  phoneNumber: user.phoneNumber,
  email: user.email,
};

export interface ISupportRepository {
  createTicket(input: CreateSupportTicketInput): Promise<SupportTicketDTO>;
  listUserTickets(): Promise<SupportTicketDTO[]>;
  getUserTicketsSummary(): Promise<UserSupportSummaryDTO>;

  // Admin support management
  adminListTickets(): Promise<AdminSupportTicketDTO[]>;
  adminGetTicketsSummary(): Promise<AdminSupportSummaryDTO>;
  adminAnswerTicket(input: AnswerSupportTicketInput): Promise<AdminSupportTicketDTO>;
}

export class SupportRepository implements ISupportRepository {
  public async createTicket(input: CreateSupportTicketInput): Promise<SupportTicketDTO> {
    const session = await userRepository.verifySession();
    const log = createLogger("support", session.user);
    const parsed = v.parse(CreateSupportTicketSchema, input);

    const [created] = await db
      .insert(supportTicket)
      .values({
        id: crypto.randomUUID(),
        userId: session.user.id,
        title: parsed.title,
        description: parsed.description,
        status: "open",
      })
      .returning(supportTicketSelectColumns);

    log.info("User created support ticket", { ticketId: created.id, title: created.title });
    return created;
  }

  public async listUserTickets(): Promise<SupportTicketDTO[]> {
    const session = await userRepository.verifySession();
    const log = createLogger("support", session.user);

    const records = await db
      .select(supportTicketSelectColumns)
      .from(supportTicket)
      .where(eq(supportTicket.userId, session.user.id))
      .orderBy(desc(supportTicket.createdAt));

    log.debug("Listed user support tickets", { count: records.length });
    return records;
  }

  public async getUserTicketsSummary(): Promise<UserSupportSummaryDTO> {
    const session = await userRepository.verifySession();
    const log = createLogger("support", session.user);

    const [countsRow] = await db
      .select({
        totalTickets: count(),
        openTickets: sql<number>`count(*) filter (where ${supportTicket.status} = 'open')::int`,
        answeredTickets: sql<number>`count(*) filter (where ${supportTicket.status} = 'answered')::int`,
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
      latestTicket: latestTicket ?? null,
    };

    log.debug("Retrieved user support summary", { totalTickets: summary.totalTickets });
    return summary;
  }

  public async adminListTickets(): Promise<AdminSupportTicketDTO[]> {
    const { log } = await this.requireAdminContext();

    const rows = await db
      .select({
        ticket: supportTicketSelectColumns,
        user: ticketUserSelectColumns,
      })
      .from(supportTicket)
      .innerJoin(user, eq(supportTicket.userId, user.id))
      .orderBy(asc(supportTicket.status), desc(supportTicket.createdAt));

    log.debug("Admin listed all support tickets", { count: rows.length });
    return rows.map((row) => ({
      ...row.ticket,
      user: row.user,
    }));
  }

  public async adminGetTicketsSummary(): Promise<AdminSupportSummaryDTO> {
    const { log } = await this.requireAdminContext();

    const [countsRow] = await db
      .select({
        totalTickets: count(),
        openTickets: sql<number>`count(*) filter (where ${supportTicket.status} = 'open')::int`,
        answeredTickets: sql<number>`count(*) filter (where ${supportTicket.status} = 'answered')::int`,
      })
      .from(supportTicket);

    const summary: AdminSupportSummaryDTO = {
      totalTickets: Number(countsRow?.totalTickets ?? 0),
      openTickets: Number(countsRow?.openTickets ?? 0),
      answeredTickets: Number(countsRow?.answeredTickets ?? 0),
    };

    log.debug("Admin retrieved support summary", summary);
    return summary;
  }

  public async adminAnswerTicket(input: AnswerSupportTicketInput): Promise<AdminSupportTicketDTO> {
    const { session, log } = await this.requireAdminContext();
    const parsed = v.parse(AnswerSupportTicketSchema, input);

    const [updated] = await db
      .update(supportTicket)
      .set({
        adminAnswer: parsed.answer,
        status: "answered",
        answeredById: session.user.id,
        answeredAt: new Date(),
      })
      .where(eq(supportTicket.id, parsed.ticketId))
      .returning(supportTicketSelectColumns);

    if (!updated) {
      log.warn("Admin answer target support ticket not found", { ticketId: parsed.ticketId });
      throw new Error("Support ticket not found.");
    }

    const [ticketUser] = await db
      .select(ticketUserSelectColumns)
      .from(user)
      .where(eq(user.id, updated.userId))
      .limit(1);

    if (!ticketUser) {
      log.warn("Support ticket owner not found after answer", {
        ticketId: updated.id,
        userId: updated.userId,
      });
      throw new Error("Ticket owner not found.");
    }

    log.info("Admin answered support ticket", { ticketId: updated.id });
    return {
      ...updated,
      user: ticketUser,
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
