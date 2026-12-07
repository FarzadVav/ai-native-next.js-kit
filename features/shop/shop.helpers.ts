import * as v from "valibot";

import { ZarinpalError } from "@/services/payment/zarinpal";
import type { OrderStatus, PaymentStatus, ShopCurrency } from "./shop.types";

const PRICE_FORMATTER = new Intl.NumberFormat("en-US");

export type StatusDisplayMeta = {
  label: string;
  badgeClassName: string;
};

export const ORDER_STATUS_META: Record<OrderStatus, StatusDisplayMeta> = {
  pending: {
    label: "Pending",
    badgeClassName: "bg-secondary/15 text-secondary border-secondary/30",
  },
  paid: {
    label: "Paid",
    badgeClassName: "bg-primary/15 text-primary border-primary/30",
  },
  processing: {
    label: "Processing",
    badgeClassName: "bg-primary/15 text-primary border-primary/30",
  },
  finished: {
    label: "Finished",
    badgeClassName: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  },
  failed: {
    label: "Failed",
    badgeClassName: "bg-destructive/15 text-destructive border-destructive/30",
  },
  cancelled: {
    label: "Cancelled",
    badgeClassName: "bg-muted text-muted-foreground border-border",
  },
  refunded: {
    label: "Refunded",
    badgeClassName: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  },
};

export const PAYMENT_STATUS_META: Record<PaymentStatus, StatusDisplayMeta> = {
  pending: {
    label: "Pending",
    badgeClassName: "bg-secondary/15 text-secondary border-secondary/30",
  },
  paid: {
    label: "Paid",
    badgeClassName: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  },
  failed: {
    label: "Failed",
    badgeClassName: "bg-destructive/15 text-destructive border-destructive/30",
  },
  cancelled: {
    label: "Cancelled",
    badgeClassName: "bg-muted text-muted-foreground border-border",
  },
  reversed: {
    label: "Reversed",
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

export function formatShopPrice(amount: number, currency: ShopCurrency): string {
  const unit = currency === "IRT" ? "Toman" : "IRR";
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

  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return fallback;
}
