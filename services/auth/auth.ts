import { betterAuth } from "better-auth/minimal";
import { nextCookies } from "better-auth/next-js";
import type { BetterAuthOptions } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { phoneNumber, customSession } from "better-auth/plugins";

import { db } from "../db/db";
import { account, session, user, verification } from "../db/schema";

const options = {
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: { user, session, account, verification },
  }),

  emailAndPassword: { enabled: false },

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
        console.log(`[Auth OTP] ${phoneNumber}: ${code}`);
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

export type Session = typeof auth.$Infer.Session;
export type SessionUser = Session["user"];
