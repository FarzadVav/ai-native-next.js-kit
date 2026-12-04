import { betterAuth } from "better-auth/minimal";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { phoneNumber } from "better-auth/plugins";

import { db } from "../db/db";
import { account, session, user, verification } from "../db/schema";

export type Session = typeof auth.$Infer.Session;

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user,
      session,
      account,
      verification,
    },
  }),
  plugins: [
    phoneNumber({
      otpLength: 4,
      phoneNumberValidator: (phone) => /^09\d{9}$/.test(phone),
      sendOTP: ({ phoneNumber: phone, code }) => {
        // TODO: Integrate SMS provider in services/sms when ready.
        console.log(`[Auth OTP] ${phone}: ${code}`);
      },
      signUpOnVerification: {
        getTempEmail: (phone) => `${phone}@phone.local`,
        getTempName: (phone) => phone,
      },
    }),
    nextCookies(),
  ],
});
