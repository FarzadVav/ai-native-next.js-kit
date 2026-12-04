import * as v from "valibot";

export const PhoneSchema = v.object({
  phoneNumber: v.pipe(v.string(), v.regex(/^09\d{9}$/, "Enter a valid phone number.")),
});

export const OTPSchema = v.object({
  code: v.pipe(v.string(), v.regex(/^\d{4}$/, "Enter a valid 4-digit code.")),
});
