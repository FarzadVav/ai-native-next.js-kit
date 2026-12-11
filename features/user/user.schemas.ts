import * as v from "valibot";

export const PhoneSchema = v.object({
  phoneNumber: v.pipe(v.string(), v.regex(/^09\d{9}$/, "Enter a valid phone number.")),
});

export const OTPSchema = v.object({
  code: v.pipe(v.string(), v.regex(/^\d{4}$/, "Enter a valid 4-digit code.")),
});

export const AdminUserRoleSchema = v.picklist(["user", "admin"], "Select a valid role.");

export const AdminPhoneSchema = v.pipe(
  v.string(),
  v.trim(),
  v.regex(/^09\d{9}$/, "Enter a valid phone number."),
);

export const AdminUserIdSchema = v.pipe(
  v.string(),
  v.trim(),
  v.minLength(1, "User ID is required."),
);

export const AdminUserFormSchema = v.object({
  name: v.pipe(
    v.string(),
    v.trim(),
    v.minLength(1, "Enter a name."),
    v.maxLength(255, "Name must be 255 characters or fewer."),
  ),
  phoneNumber: AdminPhoneSchema,
  email: v.pipe(
    v.string(),
    v.trim(),
    v.check(
      (value) => value === "" || v.safeParse(v.pipe(v.string(), v.email()), value).success,
      "Enter a valid email address.",
    ),
  ),
  role: AdminUserRoleSchema,
});

export const UpdateAdminUserRoleSchema = v.object({
  userId: AdminUserIdSchema,
  role: AdminUserRoleSchema,
});
