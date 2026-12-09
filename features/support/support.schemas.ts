import * as v from "valibot";

export const SupportTicketIdSchema = v.pipe(
  v.string(),
  v.trim(),
  v.minLength(1, "Ticket ID is required."),
);

export const CreateSupportTicketSchema = v.object({
  title: v.pipe(
    v.string(),
    v.trim(),
    v.minLength(3, "Title must be at least 3 characters."),
    v.maxLength(255, "Title must be 255 characters or fewer."),
  ),
  description: v.pipe(
    v.string(),
    v.trim(),
    v.minLength(10, "Description must be at least 10 characters."),
    v.maxLength(4000, "Description must be 4000 characters or fewer."),
  ),
});

export const AnswerSupportTicketFormSchema = v.object({
  answer: v.pipe(
    v.string(),
    v.trim(),
    v.minLength(1, "Enter an answer."),
    v.maxLength(4000, "Answer must be 4000 characters or fewer."),
  ),
});

export const AnswerSupportTicketSchema = v.object({
  ticketId: SupportTicketIdSchema,
  answer: AnswerSupportTicketFormSchema.entries.answer,
});
