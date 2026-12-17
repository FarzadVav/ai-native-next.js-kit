import * as v from "valibot";

export const BuyStarsFormSchema = v.object({
  starsAmount: v.pipe(
    v.number("مقدار استارز باید عدد معتبر باشد."),
    v.integer("مقدار استارز باید عدد صحیح باشد."),
    v.minValue(50, "حداقل مقدار خرید ۵۰ استارز است."),
    v.maxValue(100000, "حداکثر مقدار خرید در هر سفارش ۱۰۰,۰۰۰ استارز است."),
  ),
  telegramUsername: v.pipe(
    v.string("آیدی تلگرام الزامی است."),
    v.trim(),
    v.regex(
      /^@?[a-zA-Z][a-zA-Z0-9_]{4,31}$/,
      "آیدی تلگرام معتبر نیست (حداقل ۵ کاراکتر انگلیسی، مثلاً @getstars).",
    ),
  ),
});

export const ReviewFormSchema = v.object({
  comment: v.pipe(
    v.string("متن نظر الزامی است."),
    v.trim(),
    v.minLength(10, "لطفاً حداقل ۱۰ کاراکتر درباره تجربه خرید خود بنویسید."),
    v.maxLength(500, "متن نظر نمی‌تواند بیشتر از ۵۰۰ کاراکتر باشد."),
  ),
});
