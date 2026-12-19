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
const devOtpStore = new Map<string, string>();

/**
 * Reads and removes the last generated OTP for a phone number in development mode only.
 */
export function consumeDevOtpCode(phoneNumber: string): string | undefined {
  if (process.env.NODE_ENV !== "development") {
    return undefined;
  }

  const code = devOtpStore.get(phoneNumber);
  devOtpStore.delete(phoneNumber);
  return code;
}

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
      firstName: {
        type: "string",
        required: false,
        input: false,
      },
      lastName: {
        type: "string",
        required: false,
        input: false,
      },
      nationalCode: {
        type: "string",
        required: false,
        input: false,
      },
      isBlocked: {
        type: "boolean",
        required: false,
        defaultValue: false,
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

        if (process.env.NODE_ENV === "development") {
          devOtpStore.set(phoneNumber, code);
        }

        try {
          const result = await smsIrService.sendVerificationCode(phoneNumber, code);
          otpLogger.info("Verification OTP SMS sent", {
            messageId: result.messageId,
            cost: result.cost,
          });
        } catch (error) {
          devOtpStore.delete(phoneNumber);
          otpLogger.error("Failed to send verification OTP SMS", error);

          if (
            error instanceof SmsIrError &&
            (error.statusCode === 400 || error.apiStatus === 104)
          ) {
            throw new APIError("BAD_REQUEST", {
              message: "شماره موبایل برای ارسال پیامک تایید معتبر نیست.",
            });
          }

          throw new APIError("INTERNAL_SERVER_ERROR", {
            message: "امکان ارسال کد تایید وجود نداشت. لطفاً دقایقی دیگر دوباره تلاش کنید.",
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
          firstName: user.firstName ?? null,
          lastName: user.lastName ?? null,
          nationalCode: user.nationalCode ?? null,
          isBlocked: Boolean(user.isBlocked),
          role: user.role,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        },
      };
    }, options),
    nextCookies(),
  ],
});
