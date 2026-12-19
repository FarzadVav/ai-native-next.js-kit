import * as v from "valibot";

export function isSafeImageUrl(raw: string): boolean {
  const value = raw.trim();
  if (value === "") {
    return true;
  }

  if (value.startsWith("/") && !value.startsWith("//")) {
    return true;
  }

  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export const ArticleIdSchema = v.pipe(
  v.string("شناسه مقاله الزامی است."),
  v.trim(),
  v.minLength(1, "شناسه مقاله الزامی است."),
);

export const ArticleSlugSchema = v.pipe(
  v.string("اسلاگ مقاله الزامی است."),
  v.trim(),
  v.minLength(1, "اسلاگ مقاله الزامی است."),
  v.maxLength(255, "اسلاگ نمی‌تواند بیشتر از ۲۵۵ کاراکتر باشد."),
);

export const ArticleSortSchema = v.picklist(["newest", "oldest", "title", "read_time"]);

export const ArticleFormSchema = v.object({
  title: v.pipe(
    v.string("عنوان مقاله الزامی است."),
    v.trim(),
    v.minLength(3, "عنوان مقاله باید حداقل ۳ کاراکتر باشد."),
    v.maxLength(255, "عنوان مقاله نمی‌تواند بیشتر از ۲۵۵ کاراکتر باشد."),
  ),
  slug: v.pipe(
    v.string(),
    v.trim(),
    v.maxLength(255, "اسلاگ نمی‌تواند بیشتر از ۲۵۵ کاراکتر باشد."),
  ),
  imageUrl: v.pipe(
    v.string(),
    v.trim(),
    v.maxLength(1000, "آدرس تصویر بیش از حد طولانی است."),
    v.check(
      isSafeImageUrl,
      "آدرس تصویر باید یک لینک معتبر http/https یا مسیر نسبی (با شروع /) باشد.",
    ),
  ),
  excerpt: v.pipe(
    v.string(),
    v.trim(),
    v.maxLength(600, "خلاصه مقاله نمی‌تواند بیشتر از ۶۰۰ کاراکتر باشد."),
  ),
  category: v.pipe(
    v.string(),
    v.trim(),
    v.maxLength(100, "دسته‌بندی نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد."),
  ),
  readTimeMinutes: v.pipe(
    v.number("زمان مطالعه باید عددی باشد."),
    v.integer("زمان مطالعه باید عدد صحیح باشد."),
    v.minValue(1, "زمان مطالعه حداقل ۱ دقیقه است."),
    v.maxValue(120, "زمان مطالعه نمی‌تواند بیشتر از ۱۲۰ دقیقه باشد."),
  ),
  content: v.pipe(
    v.string("محتوای مقاله الزامی است."),
    v.trim(),
    v.minLength(10, "محتوای مقاله باید حداقل ۱۰ کاراکتر باشد."),
  ),
  isPublished: v.boolean(),
});
