import { betterAuth } from "better-auth/minimal";
import { nextCookies } from "better-auth/next-js";
import type { BetterAuthOptions } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { phoneNumber, customSession } from "better-auth/plugins";

import { db } from "../db/db";
import { createLogger } from "../logging/logging";
import { account, session, user, verification } from "../db/schema";

const authSystemLogger = createLogger("auth", "system");

const options = {
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: { user, session, account, verification },
  }),

  emailAndPassword: { enabled: false },

  logger: {
    level: process.env.NODE_ENV === "production" ? "info" : "debug",
    log: (level, message, ...args) => {
      const meta = args.length > 0 ? { details: args } : undefined;
      if (level === "error") {
        const firstError = args.find((arg) => arg instanceof Error);
        authSystemLogger.error(message, firstError, meta);
        return;
      }
      authSystemLogger[level](message, meta);
    },
  },

  user: {
    additionalFields: {
      role: {
        type: ["user", "admin"],
        required: false,
        defaultValue: "user",
        input: false,
      },
    },
  },

  plugins: [
    phoneNumber({
      otpLength: 4,
      phoneNumberValidator: (phone) => /^09\d{9}$/.test(phone),
      sendOTP: ({ phoneNumber, code }) => {
        const otpLogger = createLogger("auth", phoneNumber);
        otpLogger.info(
          "Verification OTP generated",
          process.env.NODE_ENV !== "production" ? { otpPreview: code } : undefined,
        );
      },
      signUpOnVerification: {
        getTempEmail: (phone) => `${phone}@users.example.com`,
        getTempName: (phone) => phone,
      },
    }),
  ],
} satisfies BetterAuthOptions;

export const auth = betterAuth({
  ...options,
  plugins: [
    ...options.plugins,
    customSession(async ({ user, session }) => {
      return {
        session,
        user: {
          id: user.id,
          name: user.name,
          image: user.image,
          phoneNumber: user.phoneNumber,
          phoneNumberVerified: user.phoneNumberVerified,
          role: user.role,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        },
      };
    }, options),
    nextCookies(),
  ],
});
