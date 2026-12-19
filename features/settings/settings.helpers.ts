import * as v from "valibot";

import { SITE_FEATURE_ICON_KEYS, type SiteFeatureIconKey } from "./settings.types";

export const SITE_FEATURE_ICON_LABELS: Record<SiteFeatureIconKey, string> = {
  zap: "صاعقه (سرعت)",
  "at-sign": "آیدی تلگرام (@)",
  "trending-up": "نمودار نرخ لحظه‌ای",
  "shield-check": "سپر امنیت",
  gift: "هدیه (Gift)",
  headphones: "پشتیبانی",
  lock: "قفل (رمزگذاری)",
  clock: "زمان / تحویل سریع",
  sparkles: "ستاره درخشان",
  star: "ستاره",
  "check-circle": "تاییدشده",
  wallet: "کیف پول / پرداخت",
  globe: "بین‌المللی",
  "message-circle": "گفتگو / تیکت",
};

export function normalizeFeatureIconKey(raw: string): SiteFeatureIconKey {
  if ((SITE_FEATURE_ICON_KEYS as readonly string[]).includes(raw)) {
    return raw as SiteFeatureIconKey;
  }

  return "zap";
}

export function getSettingsActionErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof v.ValiError) {
    return error.issues[0]?.message ?? fallback;
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return fallback;
}
