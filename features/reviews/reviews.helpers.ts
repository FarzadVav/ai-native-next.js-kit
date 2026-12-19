import * as v from "valibot";

export const REVIEW_STATUS_META = {
  approved: {
    label: "تاییدشده",
    badgeClassName: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  },
  pending: {
    label: "در انتظار تایید",
    badgeClassName: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  },
  featured: {
    label: "برگزیده",
    badgeClassName: "bg-primary/15 text-primary border-primary/30",
  },
} as const;

export function getReviewActionErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof v.ValiError) {
    return error.issues[0]?.message ?? fallback;
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return fallback;
}
