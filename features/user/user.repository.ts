import { cache } from "react";
import { eq } from "drizzle-orm";
import { headers } from "next/headers";

import { user } from "./user.table";
import { db } from "@/services/db/db";
import { auth } from "@/services/auth/auth";
import { UserSession, UserDTO } from "./user.types";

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
      throw new Error("Unauthorized");
    }

    return session;
  });

  public async requireRole(allowedRoles: UserSession["user"]["role"][]): Promise<UserSession> {
    const session = await this.verifySession();

    if (!allowedRoles.includes(session.user.role)) {
      throw new Error("Forbidden");
    }

    return session;
  }

  public readonly getSession = cache(async (): Promise<UserDTO | null> => {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      return null;
    }

    return this.toDTO(session.user);
  });

  public async findById(userId: string): Promise<UserDTO | null> {
    const session = await this.verifySession();

    if (session.user.id !== userId && session.user.role !== "admin") {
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

    return record ?? null;
  }

  public async sendOTPCode(phoneNumber: string): Promise<{ message?: string }> {
    return auth.api.sendPhoneNumberOTP({
      body: { phoneNumber },
      headers: await headers(),
    });
  }

  public async login(phoneNumber: string, code: string): Promise<{ status: boolean }> {
    return auth.api.verifyPhoneNumber({
      body: {
        code,
        phoneNumber,
        disableSession: false,
        updatePhoneNumber: false,
      },
      headers: await headers(),
    });
  }

  public async logout(): Promise<void> {
    await this.verifySession();

    await auth.api.signOut({
      headers: await headers(),
    });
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
