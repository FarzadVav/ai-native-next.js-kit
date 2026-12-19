import * as v from "valibot";

import type { SupportTicketStatus } from "./support.types";

export type SupportStatusDisplayMeta = {
  label: string;
  badgeClassName: string;
};

export const SUPPORT_TICKET_STATUS_META: Record<SupportTicketStatus, SupportStatusDisplayMeta> = {
  open: {
    label: "باز",
    badgeClassName: "bg-secondary/15 text-secondary border-secondary/30",
  },
  answered: {
    label: "پاسخ‌داده‌شده",
    badgeClassName: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  },
  closed: {
    label: "بسته‌شده",
    badgeClassName: "bg-muted text-muted-foreground border-border",
  },
};

export function getSupportActionErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof v.ValiError) {
    return error.issues[0]?.message ?? fallback;
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return fallback;
}
