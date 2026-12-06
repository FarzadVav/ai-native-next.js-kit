import { betterAuth } from "better-auth/minimal";
import { APIError } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import type { BetterAuthOptions } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { phoneNumber, customSession } from "better-auth/plugins";

import { db } from "../db/db";
import { createLogger } from "../logging/logging";
import { SmsIrError, smsIrService } from "../sms/sms-ir";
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
      sendOTP: async ({ phoneNumber, code }) => {
        const otpLogger = createLogger("auth", phoneNumber);
        otpLogger.debug(
          "Verification OTP generated",
          process.env.NODE_ENV !== "production" ? { otpPreview: code } : undefined,
        );

        try {
          const result = await smsIrService.sendVerificationCode(phoneNumber, code);
          otpLogger.info("Verification OTP SMS sent", {
            messageId: result.messageId,
            cost: result.cost,
          });
        } catch (error) {
          otpLogger.error("Failed to send verification OTP SMS", error);

          if (
            error instanceof SmsIrError &&
            (error.statusCode === 400 || error.apiStatus === 104)
          ) {
            throw new APIError("BAD_REQUEST", {
              message: "Invalid phone number for SMS verification.",
            });
          }

          throw new APIError("INTERNAL_SERVER_ERROR", {
            message: "Could not send the verification code. Please try again later.",
          });
        }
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
