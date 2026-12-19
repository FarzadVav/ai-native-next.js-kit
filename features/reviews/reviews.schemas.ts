import * as v from "valibot";

export const ReviewIdSchema = v.pipe(
  v.string("شناسه نظر الزامی است."),
  v.trim(),
  v.minLength(1, "شناسه نظر الزامی است."),
);

export const SubmitReviewSchema = v.object({
  rating: v.pipe(
    v.number("امتیاز الزامی است."),
    v.integer("امتیاز باید عدد صحیح باشد."),
    v.minValue(1, "امتیاز باید بین ۱ تا ۵ باشد."),
    v.maxValue(5, "امتیاز باید بین ۱ تا ۵ باشد."),
  ),
  comment: v.pipe(
    v.string("متن نظر الزامی است."),
    v.trim(),
    v.minLength(10, "لطفاً حداقل ۱۰ کاراکتر درباره تجربه خرید خود بنویسید."),
    v.maxLength(500, "متن نظر نمی‌تواند بیشتر از ۵۰۰ کاراکتر باشد."),
  ),
});

export const AdminReviewFormSchema = v.object({
  authorName: v.pipe(
    v.string("نام نویسنده الزامی است."),
    v.trim(),
    v.minLength(2, "نام نویسنده باید حداقل ۲ کاراکتر باشد."),
    v.maxLength(120, "نام نویسنده نمی‌تواند بیشتر از ۱۲۰ کاراکتر باشد."),
  ),
  rating: SubmitReviewSchema.entries.rating,
  comment: SubmitReviewSchema.entries.comment,
  isApproved: v.boolean(),
  isFeatured: v.boolean(),
});
