import { cache } from "react";
import { eq } from "drizzle-orm";
import { headers } from "next/headers";

import { user } from "./user.table";
import { db } from "@/services/db/db";
import { auth } from "@/services/auth/auth";
import { UserSession, UserDTO } from "./user.types";
import { createLogger } from "@/services/logging/logging";

export interface IUserRepository {
  verifySession(): Promise<UserSession>;
  requireRole(allowedRoles: UserSession["user"]["role"][]): Promise<UserSession>;
  getSession(): Promise<UserDTO | null>;
  findById(userId: string): Promise<UserDTO | null>;
  sendOTPCode(phoneNumber: string): Promise<{ message?: string }>;
  login(phoneNumber: string, code: string): Promise<{ status: boolean }>;
  logout(): Promise<void>;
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
