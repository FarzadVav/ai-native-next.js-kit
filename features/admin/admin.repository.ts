import * as v from "valibot";
import { count, desc, eq, sql } from "drizzle-orm";

import { db } from "@/services/db/db";
import { user } from "@/features/user/user.table";
import { createLogger } from "@/services/logging/logging";
import { userRepository } from "@/features/user/user.repository";
import { AdminUserFormSchema, AdminUserIdSchema, UpdateAdminUserRoleSchema } from "./admin.schemas";
import type {
  AdminUserDTO,
  AdminUserRole,
  AdminUsersSummaryDTO,
  CreateAdminUserInput,
  UpdateAdminUserInput,
} from "./admin.types";

const userSelectColumns = {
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

export interface IAdminRepository {
  listUsers(): Promise<AdminUserDTO[]>;
  getUsersSummary(): Promise<AdminUsersSummaryDTO>;
  findUserById(userId: string): Promise<AdminUserDTO | null>;
  createUser(input: CreateAdminUserInput): Promise<AdminUserDTO>;
  updateUser(input: UpdateAdminUserInput): Promise<AdminUserDTO>;
  updateUserRole(userId: string, role: AdminUserRole): Promise<AdminUserDTO>;
  deleteUser(userId: string): Promise<void>;
}

export class AdminRepository implements IAdminRepository {
  public async listUsers(): Promise<AdminUserDTO[]> {
    const session = await userRepository.requireRole(["admin"]);
    const log = createLogger("admin", session.user);

    const records = await db.select(userSelectColumns).from(user).orderBy(desc(user.createdAt));

    log.debug("Admin listed users", { count: records.length });
    return records;
  }

  public async getUsersSummary(): Promise<AdminUsersSummaryDTO> {
    const session = await userRepository.requireRole(["admin"]);
    const log = createLogger("admin", session.user);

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

  public async findUserById(userId: string): Promise<AdminUserDTO | null> {
    const session = await userRepository.requireRole(["admin"]);
    const log = createLogger("admin", session.user);
    const parsedId = v.parse(AdminUserIdSchema, userId);

    const [record] = await db
      .select(userSelectColumns)
      .from(user)
      .where(eq(user.id, parsedId))
      .limit(1);

    log.debug("Admin looked up user by id", { targetUserId: parsedId, found: Boolean(record) });
    return record ?? null;
  }

  public async createUser(input: CreateAdminUserInput): Promise<AdminUserDTO> {
    const session = await userRepository.requireRole(["admin"]);
    const log = createLogger("admin", session.user);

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
      .returning(userSelectColumns);

    log.info("Admin created user", { targetUserId: created.id, role: created.role });
    return created;
  }

  public async updateUser(input: UpdateAdminUserInput): Promise<AdminUserDTO> {
    const session = await userRepository.requireRole(["admin"]);
    const log = createLogger("admin", session.user);

    const parsedId = v.parse(AdminUserIdSchema, input.id);
    const parsed = v.parse(AdminUserFormSchema, {
      name: input.name,
      phoneNumber: input.phoneNumber,
      email: input.email ?? "",
      role: input.role,
    });

    if (parsedId === session.user.id && parsed.role !== "admin") {
      log.warn("Admin attempted to remove own admin role");
      throw new Error("You cannot remove your own admin role.");
    }

    const [updated] = await db
      .update(user)
      .set({
        name: parsed.name,
        phoneNumber: parsed.phoneNumber,
        email: resolveUserEmail(parsed.phoneNumber, parsed.email),
        role: parsed.role,
      })
      .where(eq(user.id, parsedId))
      .returning(userSelectColumns);

    if (!updated) {
      log.warn("Admin update target user not found", { targetUserId: parsedId });
      throw new Error("User not found.");
    }

    log.info("Admin updated user", { targetUserId: updated.id, role: updated.role });
    return updated;
  }

  public async updateUserRole(userId: string, role: AdminUserRole): Promise<AdminUserDTO> {
    const session = await userRepository.requireRole(["admin"]);
    const log = createLogger("admin", session.user);

    const parsed = v.parse(UpdateAdminUserRoleSchema, { userId, role });

    if (parsed.userId === session.user.id && parsed.role !== "admin") {
      log.warn("Admin attempted to remove own admin role");
      throw new Error("You cannot remove your own admin role.");
    }

    const [updated] = await db
      .update(user)
      .set({ role: parsed.role })
      .where(eq(user.id, parsed.userId))
      .returning(userSelectColumns);

    if (!updated) {
      log.warn("Admin role update target user not found", { targetUserId: parsed.userId });
      throw new Error("User not found.");
    }

    log.info("Admin updated user role", { targetUserId: updated.id, role: updated.role });
    return updated;
  }

  public async deleteUser(userId: string): Promise<void> {
    const session = await userRepository.requireRole(["admin"]);
    const log = createLogger("admin", session.user);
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
}

export const adminRepository = new AdminRepository();
