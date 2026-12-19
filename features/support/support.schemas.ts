import * as v from "valibot";

export const SupportTicketIdSchema = v.pipe(
  v.string(),
  v.trim(),
  v.minLength(1, "شناسه تیکت الزامی است."),
);

export const CreateSupportTicketSchema = v.object({
  title: v.pipe(
    v.string(),
    v.trim(),
    v.minLength(3, "عنوان باید حداقل ۳ کاراکتر باشد."),
    v.maxLength(255, "عنوان نباید بیشتر از ۲۵۵ کاراکتر باشد."),
  ),
  description: v.pipe(
    v.string(),
    v.trim(),
    v.minLength(10, "توضیحات باید حداقل ۱۰ کاراکتر باشد."),
    v.maxLength(4000, "توضیحات نباید بیشتر از ۴۰۰۰ کاراکتر باشد."),
  ),
  orderId: v.optional(v.nullable(v.pipe(v.string(), v.trim()))),
  paymentId: v.optional(v.nullable(v.pipe(v.string(), v.trim()))),
});

export const SupportMessageFormSchema = v.object({
  body: v.pipe(
    v.string("متن پیام الزامی است."),
    v.trim(),
    v.minLength(1, "متن پیام را وارد کنید."),
    v.maxLength(4000, "پیام نباید بیشتر از ۴۰۰۰ کاراکتر باشد."),
  ),
});

export const SendSupportMessageSchema = v.object({
  ticketId: SupportTicketIdSchema,
  body: SupportMessageFormSchema.entries.body,
});

export const AnswerSupportTicketFormSchema = v.object({
  answer: v.pipe(
    v.string(),
    v.trim(),
    v.minLength(1, "متن پاسخ را وارد کنید."),
    v.maxLength(4000, "پاسخ نباید بیشتر از ۴۰۰۰ کاراکتر باشد."),
  ),
});

export const AnswerSupportTicketSchema = v.object({
  ticketId: SupportTicketIdSchema,
  answer: AnswerSupportTicketFormSchema.entries.answer,
});
