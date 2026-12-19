import * as v from "valibot";

import { ZarinpalError } from "@/services/payment/zarinpal";
import { StarsPricingError } from "@/services/pricing/stars-pricing";
import { TelegramMtprotoError } from "@/services/telegram/mtproto";
import type { OrderStatus, PaymentStatus, ShopCurrency } from "./shop.types";

const PRICE_FORMATTER = new Intl.NumberFormat("fa-IR");

export type StatusDisplayMeta = {
  label: string;
  badgeClassName: string;
};

export const ORDER_STATUS_META: Record<OrderStatus, StatusDisplayMeta> = {
  pending: {
    label: "در انتظار پرداخت",
    badgeClassName: "bg-secondary/15 text-secondary border-secondary/30",
  },
  paid: {
    label: "در صف انجام",
    badgeClassName: "bg-primary/15 text-primary border-primary/30",
  },
  processing: {
    label: "در حال انجام",
    badgeClassName: "bg-primary/15 text-primary border-primary/30",
  },
  finished: {
    label: "تکمیل‌شده",
    badgeClassName: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  },
  failed: {
    label: "پرداخت ناموفق",
    badgeClassName: "bg-destructive/15 text-destructive border-destructive/30",
  },
  cancelled: {
    label: "لغو شده",
    badgeClassName: "bg-muted text-muted-foreground border-border",
  },
  refunded: {
    label: "بازگشت وجه",
    badgeClassName: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  },
};

export const PAYMENT_STATUS_META: Record<PaymentStatus, StatusDisplayMeta> = {
  pending: {
    label: "در انتظار پرداخت",
    badgeClassName: "bg-secondary/15 text-secondary border-secondary/30",
  },
  paid: {
    label: "پرداخت موفق",
    badgeClassName: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  },
  failed: {
    label: "ناموفق",
    badgeClassName: "bg-destructive/15 text-destructive border-destructive/30",
  },
  cancelled: {
    label: "لغو شده",
    badgeClassName: "bg-muted text-muted-foreground border-border",
  },
  reversed: {
    label: "برگشت‌خورده",
    badgeClassName: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  },
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: ORDER_STATUS_META.pending.label,
  paid: ORDER_STATUS_META.paid.label,
  processing: ORDER_STATUS_META.processing.label,
  finished: ORDER_STATUS_META.finished.label,
  failed: ORDER_STATUS_META.failed.label,
  cancelled: ORDER_STATUS_META.cancelled.label,
  refunded: ORDER_STATUS_META.refunded.label,
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  pending: PAYMENT_STATUS_META.pending.label,
  paid: PAYMENT_STATUS_META.paid.label,
  failed: PAYMENT_STATUS_META.failed.label,
  cancelled: PAYMENT_STATUS_META.cancelled.label,
  reversed: PAYMENT_STATUS_META.reversed.label,
};

export const ACTIVE_QUEUE_ORDER_STATUSES: OrderStatus[] = ["pending", "paid", "processing"];

export const ORDER_STATUS_FA_LABELS: Record<OrderStatus, string> = {
  pending: "در انتظار پرداخت",
  paid: "در صف انجام (پرداخت شده)",
  processing: "در حال انجام",
  finished: "تکمیل‌شده",
  failed: "پرداخت ناموفق",
  cancelled: "لغو شده",
  refunded: "بازگشت وجه",
};

export const PAYMENT_STATUS_FA_LABELS: Record<PaymentStatus, string> = {
  pending: "در انتظار پرداخت",
  paid: "پرداخت موفق",
  failed: "ناموفق",
  cancelled: "لغو شده",
  reversed: "برگشت‌خورده",
};

const FA_NUMBER_FORMATTER = new Intl.NumberFormat("fa-IR");

export function formatIrtPrice(amount: number): string {
  return `${FA_NUMBER_FORMATTER.format(amount)} تومان`;
}

export function formatShopPrice(amount: number, currency: ShopCurrency): string {
  const unit = currency === "IRT" ? "تومان" : "ریال";
  return `${PRICE_FORMATTER.format(amount)} ${unit}`;
}

export function resolveAppBaseUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_APP_URL ?? process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
  return raw.replace(/\/+$/, "");
}

export function getShopActionErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof v.ValiError) {
    return error.issues[0]?.message ?? fallback;
  }

  if (error instanceof ZarinpalError) {
    return error.message;
  }

  if (error instanceof TelegramMtprotoError) {
    return error.message;
  }

  if (error instanceof StarsPricingError) {
    return error.message;
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return fallback;
}
