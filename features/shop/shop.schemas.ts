import * as v from "valibot";

import { UserKycSchema } from "@/features/user/user.schemas";
import { MAX_STARS_AMOUNT, MIN_STARS_AMOUNT } from "@/services/pricing/stars-pricing";

export const ShopCurrencySchema = v.picklist(["IRR", "IRT"], "یک واحد پول معتبر انتخاب کنید.");

export const PaymentStatusSchema = v.picklist(
  ["pending", "paid", "failed", "cancelled", "reversed"],
  "یک وضعیت پرداخت معتبر انتخاب کنید.",
);

export const OrderStatusSchema = v.picklist(
  ["pending", "paid", "processing", "finished", "failed", "cancelled", "refunded"],
  "یک وضعیت سفارش معتبر انتخاب کنید.",
);

export const ShopEntityIdSchema = v.pipe(v.string(), v.trim(), v.minLength(1, "شناسه الزامی است."));

export const ProductFormSchema = v.pipe(
  v.object({
    title: v.pipe(
      v.string(),
      v.trim(),
      v.minLength(1, "عنوان محصول را وارد کنید."),
      v.maxLength(255, "عنوان نباید بیشتر از ۲۵۵ کاراکتر باشد."),
    ),
    description: v.pipe(
      v.string(),
      v.trim(),
      v.maxLength(2000, "توضیحات نباید بیشتر از ۲۰۰۰ کاراکتر باشد."),
    ),
    price: v.pipe(
      v.number("قیمت معتبر وارد کنید."),
      v.integer("قیمت باید عدد صحیح باشد."),
      v.minValue(1000, "قیمت باید حداقل ۱,۰۰۰ باشد."),
    ),
    currency: ShopCurrencySchema,
    isActive: v.boolean(),
  }),
  v.check(
    (input) => input.currency !== "IRR" || input.price >= 10000,
    "مبلغ ریالی برای پرداخت در زرین‌پال باید حداقل ۱۰,۰۰۰ ریال باشد.",
  ),
);

export const UpdateOrderStatusSchema = v.object({
  orderId: ShopEntityIdSchema,
  status: OrderStatusSchema,
});

export const StarsAmountSchema = v.pipe(
  v.number("مقدار استارز باید عدد معتبر باشد."),
  v.integer("مقدار استارز باید عدد صحیح باشد."),
  v.minValue(MIN_STARS_AMOUNT, `حداقل مقدار خرید ${MIN_STARS_AMOUNT} استارز است.`),
  v.maxValue(MAX_STARS_AMOUNT, "حداکثر مقدار خرید در هر سفارش ۱۰۰,۰۰۰ استارز است."),
);

export const TelegramUsernameSchema = v.pipe(
  v.string("آیدی تلگرام الزامی است."),
  v.trim(),
  v.regex(
    /^@?[a-zA-Z][a-zA-Z0-9_]{4,31}$/,
    "آیدی تلگرام معتبر نیست (حداقل ۵ کاراکتر انگلیسی، مثلاً @getstars).",
  ),
);

export const StarsPurchaseInputSchema = v.object({
  starsAmount: StarsAmountSchema,
  telegramUsername: TelegramUsernameSchema,
});

export const ConfirmStarsPurchaseSchema = v.object({
  starsAmount: StarsAmountSchema,
  telegramUsername: TelegramUsernameSchema,
  firstName: v.optional(v.string()),
  lastName: v.optional(v.string()),
  nationalCode: v.optional(v.string()),
});

export const StarsPurchaseKycSchema = UserKycSchema;
