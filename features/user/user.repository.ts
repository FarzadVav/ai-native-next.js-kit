import * as v from "valibot";
import { cache } from "react";
import { count, desc, eq, sql } from "drizzle-orm";
import { headers } from "next/headers";

import { session as sessionTable, user } from "./user.table";
import { db } from "@/services/db/db";
import { auth, consumeDevOtpCode } from "@/services/auth/auth";
import { createLogger, type AppLogger } from "@/services/logging/logging";
import {
  AdminUserFormSchema,
  AdminUserIdSchema,
  SetUserBlockedSchema,
  UpdateAdminUserRoleSchema,
  UserKycSchema,
} from "./user.schemas";
import type {
  AdminUserDTO,
  AdminUserRole,
  AdminUsersSummaryDTO,
  CreateAdminUserInput,
  UpdateAdminUserInput,
  UpdateUserKycInput,
  UserDTO,
  UserKycDTO,
  UserSession,
} from "./user.types";

const adminUserSelectColumns = {
  id: user.id,
  name: user.name,
  email: user.email,
  phoneNumber: user.phoneNumber,
  phoneNumberVerified: user.phoneNumberVerified,
  firstName: user.firstName,
  lastName: user.lastName,
  nationalCode: user.nationalCode,
  isBlocked: user.isBlocked,
  role: user.role,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
};

function resolveUserEmail(phoneNumber: string, email?: string): string {
  const trimmed = email?.trim() ?? "";
  return trimmed.length > 0 ? trimmed : `${phoneNumber}@users.example.com`;
}

function nullableTrimmed(value: string | undefined): string | null {
  const trimmed = value?.trim() ?? "";
  return trimmed.length > 0 ? trimmed : null;
}

export interface IUserRepository {
  verifySession(): Promise<UserSession>;
  requireRole(allowedRoles: UserSession["user"]["role"][]): Promise<UserSession>;
  requireAdmin(): Promise<UserSession>;
  getSession(): Promise<UserDTO | null>;
  findById(userId: string): Promise<UserDTO | null>;
  getUserKycProfile(): Promise<UserKycDTO>;
  updateUserKycProfile(input: UpdateUserKycInput): Promise<UserKycDTO>;
  sendOTPCode(phoneNumber: string): Promise<{ message?: string; devOtpCode?: string }>;
  login(phoneNumber: string, code: string): Promise<{ status: boolean }>;
  logout(): Promise<void>;

  // Admin user & customer management
  adminListUsers(): Promise<AdminUserDTO[]>;
  adminListCustomers(): Promise<AdminUserDTO[]>;
  adminListAdmins(): Promise<AdminUserDTO[]>;
  adminGetUsersSummary(): Promise<AdminUsersSummaryDTO>;
  adminFindUserById(userId: string): Promise<AdminUserDTO | null>;
  adminCreateUser(input: CreateAdminUserInput): Promise<AdminUserDTO>;
  adminUpdateUser(input: UpdateAdminUserInput): Promise<AdminUserDTO>;
  adminUpdateUserRole(userId: string, role: AdminUserRole): Promise<AdminUserDTO>;
  adminSetUserBlocked(userId: string, isBlocked: boolean): Promise<AdminUserDTO>;
  adminDeleteUser(userId: string): Promise<void>;
}

export class UserRepository implements IUserRepository {
  public readonly verifySession = cache(async (): Promise<UserSession> => {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      createLogger("user", "anonymous").warn("Session verification failed: unauthorized");
      throw new Error("برای انجام این عملیات ابتدا وارد حساب کاربری خود شوید.");
    }

    if (session.user.isBlocked) {
      createLogger("user", session.user).warn("Blocked user attempted protected action");
      throw new Error("حساب کاربری شما مسدود شده است و امکان انجام عملیات وجود ندارد.");
    }

    createLogger("user", session.user).debug("Session verified");
    return session;
  });

  public async requireRole(allowedRoles: UserSession["user"]["role"][]): Promise<UserSession> {
    const session = await this.verifySession();
    const log = createLogger("user", session.user);

    if (!allowedRoles.includes(session.user.role)) {
      log.warn("Role check failed: forbidden", { allowedRoles });
      throw new Error("شما دسترسی لازم برای انجام این عملیات را ندارید.");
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
      throw new Error("شما دسترسی لازم برای انجام این عملیات را ندارید.");
    }

    const [record] = await db
      .select({
        id: user.id,
        name: user.name,
        image: user.image,
        phoneNumber: user.phoneNumber,
        phoneNumberVerified: user.phoneNumberVerified,
        firstName: user.firstName,
        lastName: user.lastName,
        nationalCode: user.nationalCode,
        isBlocked: user.isBlocked,
        role: user.role,
      })
      .from(user)
      .where(eq(user.id, userId))
      .limit(1);

    log.debug("User lookup by id completed", { targetUserId: userId, found: Boolean(record) });
    return record ?? null;
  }

  public async getUserKycProfile(): Promise<UserKycDTO> {
    const session = await this.verifySession();
    const log = createLogger("user", session.user);

    const [record] = await db
      .select({
        firstName: user.firstName,
        lastName: user.lastName,
        nationalCode: user.nationalCode,
      })
      .from(user)
      .where(eq(user.id, session.user.id))
      .limit(1);

    log.debug("Retrieved user KYC profile");
    return {
      firstName: record?.firstName ?? null,
      lastName: record?.lastName ?? null,
      nationalCode: record?.nationalCode ?? null,
    };
  }

  public async updateUserKycProfile(input: UpdateUserKycInput): Promise<UserKycDTO> {
    const session = await this.verifySession();
    const log = createLogger("user", session.user);
    const parsed = v.parse(UserKycSchema, input);

    const fullName = `${parsed.firstName} ${parsed.lastName}`.trim();

    const [updated] = await db
      .update(user)
      .set({
        firstName: parsed.firstName,
        lastName: parsed.lastName,
        nationalCode: parsed.nationalCode,
        name: fullName,
      })
      .where(eq(user.id, session.user.id))
      .returning({
        firstName: user.firstName,
        lastName: user.lastName,
        nationalCode: user.nationalCode,
      });

    log.info("Updated user KYC profile");
    return {
      firstName: updated?.firstName ?? parsed.firstName,
      lastName: updated?.lastName ?? parsed.lastName,
      nationalCode: updated?.nationalCode ?? parsed.nationalCode,
    };
  }

  public async sendOTPCode(
    phoneNumber: string,
  ): Promise<{ message?: string; devOtpCode?: string }> {
    const log = createLogger("user", phoneNumber);
    await this.assertPhoneNotBlocked(phoneNumber, log);
    log.debug("Sending OTP verification code");

    const result = await auth.api.sendPhoneNumberOTP({
      body: { phoneNumber },
      headers: await headers(),
    });

    const devOtpCode = consumeDevOtpCode(phoneNumber);
    log.info("OTP verification code requested");
    return {
      ...result,
      ...(devOtpCode ? { devOtpCode } : {}),
    };
  }

  public async login(phoneNumber: string, code: string): Promise<{ status: boolean }> {
    const log = createLogger("user", phoneNumber);
    await this.assertPhoneNotBlocked(phoneNumber, log);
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
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return;
    }

    await auth.api.signOut({
      headers: await headers(),
    });

    createLogger("user", session.user).info("User signed out");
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

  public async adminListCustomers(): Promise<AdminUserDTO[]> {
    const { log } = await this.requireAdminContext();

    const records = await db
      .select(adminUserSelectColumns)
      .from(user)
      .where(eq(user.role, "user"))
      .orderBy(desc(user.createdAt));

    log.debug("Admin listed customers", { count: records.length });
    return records;
  }

  public async adminListAdmins(): Promise<AdminUserDTO[]> {
    const { log } = await this.requireAdminContext();

    const records = await db
      .select(adminUserSelectColumns)
      .from(user)
      .where(eq(user.role, "admin"))
      .orderBy(desc(user.createdAt));

    log.debug("Admin listed admins", { count: records.length });
    return records;
  }

  public async adminGetUsersSummary(): Promise<AdminUsersSummaryDTO> {
    const { log } = await this.requireAdminContext();

    const [row] = await db
      .select({
        totalUsers: count(),
        adminCount: sql<number>`count(*) filter (where ${user.role} = 'admin')::int`,
        regularUserCount: sql<number>`count(*) filter (where ${user.role} = 'user')::int`,
        blockedUserCount: sql<number>`count(*) filter (where ${user.isBlocked} = true)::int`,
      })
      .from(user);

    const summary: AdminUsersSummaryDTO = {
      totalUsers: Number(row?.totalUsers ?? 0),
      adminCount: Number(row?.adminCount ?? 0),
      regularUserCount: Number(row?.regularUserCount ?? 0),
      blockedUserCount: Number(row?.blockedUserCount ?? 0),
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
      firstName: input.firstName ?? "",
      lastName: input.lastName ?? "",
      nationalCode: input.nationalCode ?? "",
      role: input.role,
    });

    const [created] = await db
      .insert(user)
      .values({
        id: crypto.randomUUID(),
        name: parsed.name,
        phoneNumber: parsed.phoneNumber,
        email: resolveUserEmail(parsed.phoneNumber, parsed.email),
        firstName: nullableTrimmed(parsed.firstName),
        lastName: nullableTrimmed(parsed.lastName),
        nationalCode: nullableTrimmed(parsed.nationalCode),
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
      firstName: input.firstName ?? "",
      lastName: input.lastName ?? "",
      nationalCode: input.nationalCode ?? "",
      role: input.role,
    });

    this.assertCanModifyRole(session.user.id, parsedId, parsed.role, log);

    const [updated] = await db
      .update(user)
      .set({
        name: parsed.name,
        phoneNumber: parsed.phoneNumber,
        email: resolveUserEmail(parsed.phoneNumber, parsed.email),
        firstName: nullableTrimmed(parsed.firstName),
        lastName: nullableTrimmed(parsed.lastName),
        nationalCode: nullableTrimmed(parsed.nationalCode),
        role: parsed.role,
      })
      .where(eq(user.id, parsedId))
      .returning(adminUserSelectColumns);

    if (!updated) {
      log.warn("Admin update target user not found", { targetUserId: parsedId });
      throw new Error("کاربر یافت نشد.");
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
      throw new Error("کاربر یافت نشد.");
    }

    log.info("Admin updated user role", { targetUserId: updated.id, role: updated.role });
    return updated;
  }

  public async adminSetUserBlocked(userId: string, isBlocked: boolean): Promise<AdminUserDTO> {
    const { session, log } = await this.requireAdminContext();
    const parsed = v.parse(SetUserBlockedSchema, { userId, isBlocked });

    if (parsed.userId === session.user.id) {
      log.warn("Admin attempted to block own account");
      throw new Error("امکان مسدود کردن حساب کاربری خودتان وجود ندارد.");
    }

    const updated = await db.transaction(async (tx) => {
      const [target] = await tx
        .select({ id: user.id, role: user.role })
        .from(user)
        .where(eq(user.id, parsed.userId))
        .limit(1);

      if (!target) {
        log.warn("Admin block target user not found", { targetUserId: parsed.userId });
        throw new Error("کاربر یافت نشد.");
      }

      if (parsed.isBlocked && target.role === "admin") {
        throw new Error("ابتدا نقش مدیریت این حساب را بردارید سپس مسدود کنید.");
      }

      const [nextUser] = await tx
        .update(user)
        .set({ isBlocked: parsed.isBlocked })
        .where(eq(user.id, parsed.userId))
        .returning(adminUserSelectColumns);

      // Immediately revoke all active sessions when blocking so the customer cannot act anywhere.
      if (parsed.isBlocked) {
        await tx.delete(sessionTable).where(eq(sessionTable.userId, parsed.userId));
      }

      return nextUser;
    });

    log.info("Admin updated user block status", {
      targetUserId: updated.id,
      isBlocked: updated.isBlocked,
    });
    return updated;
  }

  public async adminDeleteUser(userId: string): Promise<void> {
    const { session, log } = await this.requireAdminContext();
    const parsedId = v.parse(AdminUserIdSchema, userId);

    if (parsedId === session.user.id) {
      log.warn("Admin attempted to delete own account");
      throw new Error("امکان حذف حساب کاربری خودتان وجود ندارد.");
    }

    const [deleted] = await db.delete(user).where(eq(user.id, parsedId)).returning({ id: user.id });

    if (!deleted) {
      log.warn("Admin delete target user not found", { targetUserId: parsedId });
      throw new Error("کاربر یافت نشد.");
    }

    log.info("Admin deleted user", { targetUserId: deleted.id });
  }

  private async assertPhoneNotBlocked(phoneNumber: string, log: AppLogger): Promise<void> {
    const [existing] = await db
      .select({ id: user.id, isBlocked: user.isBlocked })
      .from(user)
      .where(eq(user.phoneNumber, phoneNumber))
      .limit(1);

    if (existing?.isBlocked) {
      log.warn("Blocked user attempted to authenticate", { targetUserId: existing.id });
      throw new Error("حساب کاربری شما مسدود شده است و امکان ورود به سیستم وجود ندارد.");
    }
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
      throw new Error("امکان برداشتن نقش مدیریت از حساب کاربری خودتان وجود ندارد.");
    }
  }

  private toDTO(sessionUser: UserSession["user"]): UserDTO {
    return {
      id: sessionUser.id,
      name: sessionUser.name,
      image: sessionUser.image,
      phoneNumber: sessionUser.phoneNumber,
      phoneNumberVerified: sessionUser.phoneNumberVerified,
      firstName: sessionUser.firstName ?? null,
      lastName: sessionUser.lastName ?? null,
      nationalCode: sessionUser.nationalCode ?? null,
      isBlocked: Boolean(sessionUser.isBlocked),
      role: sessionUser.role,
    };
  }
}

export const userRepository = new UserRepository();
