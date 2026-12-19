import * as v from "valibot";

export function isValidIranianNationalCode(raw: string): boolean {
  const code = raw.trim();
  if (!/^\d{10}$/.test(code)) {
    return false;
  }

  // Reject all-identical digits (e.g., 0000000000, 1111111111)
  if (/^(\d)\1{9}$/.test(code)) {
    return false;
  }

  const check = Number(code[9]);
  let sum = 0;
  for (let i = 0; i < 9; i += 1) {
    sum += Number(code[i]) * (10 - i);
  }
  const remainder = sum % 11;
  return remainder < 2 ? check === remainder : check === 11 - remainder;
}

export const UserKycSchema = v.object({
  firstName: v.pipe(
    v.string("نام الزامی است."),
    v.trim(),
    v.minLength(2, "نام باید حداقل ۲ کاراکتر باشد."),
    v.maxLength(120, "نام نمی‌تواند بیشتر از ۱۲۰ کاراکتر باشد."),
  ),
  lastName: v.pipe(
    v.string("نام خانوادگی الزامی است."),
    v.trim(),
    v.minLength(2, "نام خانوادگی باید حداقل ۲ کاراکتر باشد."),
    v.maxLength(120, "نام خانوادگی نمی‌تواند بیشتر از ۱۲۰ کاراکتر باشد."),
  ),
  nationalCode: v.pipe(
    v.string("کد ملی الزامی است."),
    v.trim(),
    v.regex(/^\d{10}$/, "کد ملی باید دقیقاً ۱۰ رقم انگلیسی باشد."),
    v.check(isValidIranianNationalCode, "کد ملی واردشده معتبر نیست."),
  ),
});

export const PhoneSchema = v.object({
  phoneNumber: v.pipe(v.string(), v.regex(/^09\d{9}$/, "شماره موبایل معتبر وارد کنید.")),
});

export const OTPSchema = v.object({
  code: v.pipe(v.string(), v.regex(/^\d{4}$/, "کد تایید ۴ رقمی معتبر وارد کنید.")),
});

export const AdminUserRoleSchema = v.picklist(["user", "admin"], "یک نقش معتبر انتخاب کنید.");

export const AdminPhoneSchema = v.pipe(
  v.string(),
  v.trim(),
  v.regex(/^09\d{9}$/, "شماره موبایل معتبر وارد کنید."),
);

export const AdminUserIdSchema = v.pipe(
  v.string(),
  v.trim(),
  v.minLength(1, "شناسه کاربر الزامی است."),
);

export const AdminUserFormSchema = v.object({
  name: v.pipe(
    v.string(),
    v.trim(),
    v.minLength(1, "نام نمایشی را وارد کنید."),
    v.maxLength(255, "نام نباید بیشتر از ۲۵۵ کاراکتر باشد."),
  ),
  phoneNumber: AdminPhoneSchema,
  email: v.pipe(
    v.string(),
    v.trim(),
    v.check(
      (value) => value === "" || v.safeParse(v.pipe(v.string(), v.email()), value).success,
      "نشانی ایمیل معتبر وارد کنید.",
    ),
  ),
  firstName: v.pipe(
    v.string(),
    v.trim(),
    v.maxLength(120, "نام نمی‌تواند بیشتر از ۱۲۰ کاراکتر باشد."),
  ),
  lastName: v.pipe(
    v.string(),
    v.trim(),
    v.maxLength(120, "نام خانوادگی نمی‌تواند بیشتر از ۱۲۰ کاراکتر باشد."),
  ),
  nationalCode: v.pipe(
    v.string(),
    v.trim(),
    v.check(
      (value) => value === "" || isValidIranianNationalCode(value),
      "کد ملی واردشده معتبر نیست.",
    ),
  ),
  role: AdminUserRoleSchema,
});

export const UpdateAdminUserRoleSchema = v.object({
  userId: AdminUserIdSchema,
  role: AdminUserRoleSchema,
});

export const SetUserBlockedSchema = v.object({
  userId: AdminUserIdSchema,
  isBlocked: v.boolean(),
});
