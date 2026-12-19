import * as v from "valibot";

import { StarsPurchaseInputSchema } from "@/features/shop/shop.schemas";
import { UserKycSchema } from "@/features/user/user.schemas";

export const BuyStarsFormSchema = StarsPurchaseInputSchema;
export const BuyStarsKycFormSchema = UserKycSchema;

export const ReviewFormSchema = v.object({
  comment: v.pipe(
    v.string("متن نظر الزامی است."),
    v.trim(),
    v.minLength(10, "لطفاً حداقل ۱۰ کاراکتر درباره تجربه خرید خود بنویسید."),
    v.maxLength(500, "متن نظر نمی‌تواند بیشتر از ۵۰۰ کاراکتر باشد."),
  ),
});
