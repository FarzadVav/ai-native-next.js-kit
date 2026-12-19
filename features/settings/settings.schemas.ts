import * as v from "valibot";

import { SITE_FEATURE_ICON_KEYS } from "./settings.types";

export const SettingsEntityIdSchema = v.pipe(
  v.string("شناسه الزامی است."),
  v.trim(),
  v.minLength(1, "شناسه الزامی است."),
);

export const SiteFeatureIconSchema = v.picklist(
  SITE_FEATURE_ICON_KEYS,
  "یک آیکن معتبر انتخاب کنید.",
);

export const SiteFeatureFormSchema = v.object({
  icon: SiteFeatureIconSchema,
  title: v.pipe(
    v.string("عنوان ویژگی الزامی است."),
    v.trim(),
    v.minLength(2, "عنوان ویژگی باید حداقل ۲ کاراکتر باشد."),
    v.maxLength(200, "عنوان ویژگی نمی‌تواند بیشتر از ۲۰۰ کاراکتر باشد."),
  ),
  description: v.pipe(
    v.string("توضیحات ویژگی الزامی است."),
    v.trim(),
    v.minLength(5, "توضیحات ویژگی باید حداقل ۵ کاراکتر باشد."),
    v.maxLength(1000, "توضیحات نمی‌تواند بیشتر از ۱۰۰۰ کاراکتر باشد."),
  ),
  badge: v.pipe(v.string(), v.trim(), v.maxLength(80, "برچسب نمی‌تواند بیشتر از ۸۰ کاراکتر باشد.")),
  isFeatured: v.boolean(),
  sortOrder: v.pipe(
    v.number("ترتیب نمایش باید عدد باشد."),
    v.integer("ترتیب نمایش باید عدد صحیح باشد."),
    v.minValue(0, "ترتیب نمایش نمی‌تواند منفی باشد."),
    v.maxValue(9999, "ترتیب نمایش بیش از حد مجاز است."),
  ),
});

export const SiteFaqFormSchema = v.object({
  question: v.pipe(
    v.string("متن سوال الزامی است."),
    v.trim(),
    v.minLength(5, "سوال باید حداقل ۵ کاراکتر باشد."),
    v.maxLength(400, "سوال نمی‌تواند بیشتر از ۴۰۰ کاراکتر باشد."),
  ),
  answer: v.pipe(
    v.string("متن پاسخ الزامی است."),
    v.trim(),
    v.minLength(5, "پاسخ باید حداقل ۵ کاراکتر باشد."),
    v.maxLength(3000, "پاسخ نمی‌تواند بیشتر از ۳۰۰۰ کاراکتر باشد."),
  ),
  sortOrder: v.pipe(
    v.number("ترتیب نمایش باید عدد باشد."),
    v.integer("ترتیب نمایش باید عدد صحیح باشد."),
    v.minValue(0, "ترتیب نمایش نمی‌تواند منفی باشد."),
    v.maxValue(9999, "ترتیب نمایش بیش از حد مجاز است."),
  ),
});
