export const SITE_FEATURE_ICON_KEYS = [
  "zap",
  "at-sign",
  "trending-up",
  "shield-check",
  "gift",
  "headphones",
  "lock",
  "clock",
  "sparkles",
  "star",
  "check-circle",
  "wallet",
  "globe",
  "message-circle",
] as const;

export type SiteFeatureIconKey = (typeof SITE_FEATURE_ICON_KEYS)[number];

export type SiteFeatureDTO = {
  id: string;
  icon: SiteFeatureIconKey;
  title: string;
  description: string;
  badge: string | null;
  isFeatured: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
};

export type CreateSiteFeatureInput = {
  icon: SiteFeatureIconKey;
  title: string;
  description: string;
  badge?: string;
  isFeatured: boolean;
  sortOrder: number;
};

export type UpdateSiteFeatureInput = CreateSiteFeatureInput & {
  id: string;
};

export type SiteFaqDTO = {
  id: string;
  question: string;
  answer: string;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
};

export type CreateSiteFaqInput = {
  question: string;
  answer: string;
  sortOrder: number;
};

export type UpdateSiteFaqInput = CreateSiteFaqInput & {
  id: string;
};
