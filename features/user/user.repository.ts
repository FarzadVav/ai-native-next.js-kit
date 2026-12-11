import * as v from "valibot";
import { cache } from "react";
import { count, desc, eq, sql } from "drizzle-orm";
import { headers } from "next/headers";

import { user } from "./user.table";
import { db } from "@/services/db/db";
import { auth } from "@/services/auth/auth";
import { createLogger, type AppLogger } from "@/services/logging/logging";
import { AdminUserFormSchema, AdminUserIdSchema, UpdateAdminUserRoleSchema } from "./user.schemas";
import type {
  AdminUserDTO,
  AdminUserRole,
  AdminUsersSummaryDTO,
  CreateAdminUserInput,
  UpdateAdminUserInput,
  UserDTO,
  UserSession,
} from "./user.types";

const adminUserSelectColumns = {
  id: user.id,
  name: user.name,
  email: user.email,
  phoneNumber: user.phoneNumber,
  phoneNumberVerified: user.phoneNumberVerified,
  role: user.role,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
};

function resolveUserEmail(phoneNumber: string, email?: string): string {
  const trimmed = email?.trim() ?? "";
  return trimmed.length > 0 ? trimmed : `${phoneNumber}@users.example.com`;
}

export interface IUserRepository {
  verifySession(): Promise<UserSession>;
  requireRole(allowedRoles: UserSession["user"]["role"][]): Promise<UserSession>;
  requireAdmin(): Promise<UserSession>;
  getSession(): Promise<UserDTO | null>;
  findById(userId: string): Promise<UserDTO | null>;
  sendOTPCode(phoneNumber: string): Promise<{ message?: string }>;
  login(phoneNumber: string, code: string): Promise<{ status: boolean }>;
  logout(): Promise<void>;

  // Admin user management
  adminListUsers(): Promise<AdminUserDTO[]>;
  adminGetUsersSummary(): Promise<AdminUsersSummaryDTO>;
  adminFindUserById(userId: string): Promise<AdminUserDTO | null>;
  adminCreateUser(input: CreateAdminUserInput): Promise<AdminUserDTO>;
  adminUpdateUser(input: UpdateAdminUserInput): Promise<AdminUserDTO>;
  adminUpdateUserRole(userId: string, role: AdminUserRole): Promise<AdminUserDTO>;
  adminDeleteUser(userId: string): Promise<void>;
}

export class UserRepository implements IUserRepository {
  public readonly verifySession = cache(async (): Promise<UserSession> => {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      createLogger("user", "anonymous").warn("Session verification failed: unauthorized");
      throw new Error("Unauthorized");
    }

    createLogger("user", session.user).debug("Session verified");
    return session;
  });

  public async requireRole(allowedRoles: UserSession["user"]["role"][]): Promise<UserSession> {
    const session = await this.verifySession();
    const log = createLogger("user", session.user);

    if (!allowedRoles.includes(session.user.role)) {
      log.warn("Role check failed: forbidden", { allowedRoles });
      throw new Error("Forbidden");
    }

    log.debug("Role check passed", { allowedRoles });
    return session;
  }

  public async requireAdmin(): Promise<UserSession> {
    return this.requireRole(["admin"]);
  }

  public readonly getSession = cache(async (): Promise<UserDTO | null> => {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      createLogger("user", "anonymous").debug("No active user session found");
      return null;
    }

    const dto = this.toDTO(session.user);
    createLogger("user", dto).debug("Active user session retrieved");
    return dto;
  });

  public async findById(userId: string): Promise<UserDTO | null> {
    const session = await this.verifySession();
    const log = createLogger("user", session.user);

    if (session.user.id !== userId && session.user.role !== "admin") {
      log.warn("Unauthorized findById attempt", { targetUserId: userId });
      throw new Error("Forbidden");
    }

    const [record] = await db
      .select({
        id: user.id,
        name: user.name,
        image: user.image,
        phoneNumber: user.phoneNumber,
        phoneNumberVerified: user.phoneNumberVerified,
        role: user.role,
      })
      .from(user)
      .where(eq(user.id, userId))
      .limit(1);

    log.debug("User lookup by id completed", { targetUserId: userId, found: Boolean(record) });
    return record ?? null;
  }

  public async sendOTPCode(phoneNumber: string): Promise<{ message?: string }> {
    const log = createLogger("user", phoneNumber);
    log.debug("Sending OTP verification code");

    const result = await auth.api.sendPhoneNumberOTP({
      body: { phoneNumber },
      headers: await headers(),
    });

    log.info("OTP verification code requested");
    return result;
  }

  public async login(phoneNumber: string, code: string): Promise<{ status: boolean }> {
    const log = createLogger("user", phoneNumber);
    log.debug("Verifying OTP code for login");

    const result = await auth.api.verifyPhoneNumber({
      body: {
        code,
        phoneNumber,
        disableSession: false,
        updatePhoneNumber: false,
      },
      headers: await headers(),
    });

    if (result.status) {
      log.info("Phone number verified successfully");
    } else {
      log.warn("Phone number verification returned false status");
    }

    return result;
  }

  public async logout(): Promise<void> {
    const session = await this.verifySession();
    const log = createLogger("user", session.user);

    await auth.api.signOut({
      headers: await headers(),
    });

    log.info("User signed out");
  }

  public async adminListUsers(): Promise<AdminUserDTO[]> {
    const { log } = await this.requireAdminContext();

    const records = await db
      .select(adminUserSelectColumns)
      .from(user)
      .orderBy(desc(user.createdAt));

    log.debug("Admin listed users", { count: records.length });
    return records;
  }

  public async adminGetUsersSummary(): Promise<AdminUsersSummaryDTO> {
    const { log } = await this.requireAdminContext();

    const [row] = await db
      .select({
        totalUsers: count(),
        adminCount: sql<number>`count(*) filter (where ${user.role} = 'admin')::int`,
        regularUserCount: sql<number>`count(*) filter (where ${user.role} = 'user')::int`,
      })
      .from(user);

    const summary: AdminUsersSummaryDTO = {
      totalUsers: Number(row?.totalUsers ?? 0),
      adminCount: Number(row?.adminCount ?? 0),
      regularUserCount: Number(row?.regularUserCount ?? 0),
    };

    log.debug("Admin retrieved users summary", summary);
    return summary;
  }

  public async adminFindUserById(userId: string): Promise<AdminUserDTO | null> {
    const { log } = await this.requireAdminContext();
    const parsedId = v.parse(AdminUserIdSchema, userId);

    const [record] = await db
      .select(adminUserSelectColumns)
      .from(user)
      .where(eq(user.id, parsedId))
      .limit(1);

    log.debug("Admin looked up user by id", { targetUserId: parsedId, found: Boolean(record) });
    return record ?? null;
  }

  public async adminCreateUser(input: CreateAdminUserInput): Promise<AdminUserDTO> {
    const { log } = await this.requireAdminContext();

    const parsed = v.parse(AdminUserFormSchema, {
      name: input.name,
      phoneNumber: input.phoneNumber,
      email: input.email ?? "",
      role: input.role,
    });

    const [created] = await db
      .insert(user)
      .values({
        id: crypto.randomUUID(),
        name: parsed.name,
        phoneNumber: parsed.phoneNumber,
        email: resolveUserEmail(parsed.phoneNumber, parsed.email),
        phoneNumberVerified: true,
        role: parsed.role,
      })
      .returning(adminUserSelectColumns);

    log.info("Admin created user", { targetUserId: created.id, role: created.role });
    return created;
  }

  public async adminUpdateUser(input: UpdateAdminUserInput): Promise<AdminUserDTO> {
    const { session, log } = await this.requireAdminContext();

    const parsedId = v.parse(AdminUserIdSchema, input.id);
    const parsed = v.parse(AdminUserFormSchema, {
      name: input.name,
      phoneNumber: input.phoneNumber,
      email: input.email ?? "",
      role: input.role,
    });

    this.assertCanModifyRole(session.user.id, parsedId, parsed.role, log);

    const [updated] = await db
      .update(user)
      .set({
        name: parsed.name,
        phoneNumber: parsed.phoneNumber,
        email: resolveUserEmail(parsed.phoneNumber, parsed.email),
        role: parsed.role,
      })
      .where(eq(user.id, parsedId))
      .returning(adminUserSelectColumns);

    if (!updated) {
      log.warn("Admin update target user not found", { targetUserId: parsedId });
      throw new Error("User not found.");
    }

    log.info("Admin updated user", { targetUserId: updated.id, role: updated.role });
    return updated;
  }

  public async adminUpdateUserRole(userId: string, role: AdminUserRole): Promise<AdminUserDTO> {
    const { session, log } = await this.requireAdminContext();

    const parsed = v.parse(UpdateAdminUserRoleSchema, { userId, role });

    this.assertCanModifyRole(session.user.id, parsed.userId, parsed.role, log);

    const [updated] = await db
      .update(user)
      .set({ role: parsed.role })
      .where(eq(user.id, parsed.userId))
      .returning(adminUserSelectColumns);

    if (!updated) {
      log.warn("Admin role update target user not found", { targetUserId: parsed.userId });
      throw new Error("User not found.");
    }

    log.info("Admin updated user role", { targetUserId: updated.id, role: updated.role });
    return updated;
  }

  public async adminDeleteUser(userId: string): Promise<void> {
    const { session, log } = await this.requireAdminContext();
    const parsedId = v.parse(AdminUserIdSchema, userId);

    if (parsedId === session.user.id) {
      log.warn("Admin attempted to delete own account");
      throw new Error("You cannot delete your own account.");
    }

    const [deleted] = await db.delete(user).where(eq(user.id, parsedId)).returning({ id: user.id });

    if (!deleted) {
      log.warn("Admin delete target user not found", { targetUserId: parsedId });
      throw new Error("User not found.");
    }

    log.info("Admin deleted user", { targetUserId: deleted.id });
  }

  private async requireAdminContext(): Promise<{ session: UserSession; log: AppLogger }> {
    const session = await this.requireAdmin();
    return {
      session,
      log: createLogger("user", session.user),
    };
  }

  private assertCanModifyRole(
    actorUserId: string,
    targetUserId: string,
    nextRole: AdminUserRole,
    log: AppLogger,
  ): void {
    if (targetUserId === actorUserId && nextRole !== "admin") {
      log.warn("Admin attempted to remove own admin role");
      throw new Error("You cannot remove your own admin role.");
    }
  }

  private toDTO(sessionUser: UserSession["user"]): UserDTO {
    return {
      id: sessionUser.id,
      name: sessionUser.name,
      image: sessionUser.image,
      phoneNumber: sessionUser.phoneNumber,
      phoneNumberVerified: sessionUser.phoneNumberVerified,
      role: sessionUser.role,
    };
  }
}

export const userRepository = new UserRepository();
