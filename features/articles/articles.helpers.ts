import * as v from "valibot";
import sanitizeHtml from "sanitize-html";

import type { ArticleSortOption } from "./articles.types";

const FA_NUMBER_FORMATTER = new Intl.NumberFormat("fa-IR");

export const ARTICLE_SORT_LABELS: Record<ArticleSortOption, string> = {
  newest: "جدیدترین",
  oldest: "قدیمی‌ترین",
  title: "بر اساس عنوان",
  read_time: "کوتاه‌ترین زمان مطالعه",
};

export const ARTICLE_STATUS_META = {
  published: {
    label: "منتشرشده",
    badgeClassName: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  },
  draft: {
    label: "پیش‌نویس",
    badgeClassName: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  },
} as const;

export function formatReadTime(minutes: number): string {
  const safe = Math.max(1, Math.round(minutes));
  return `${FA_NUMBER_FORMATTER.format(safe)} دقیقه مطالعه`;
}

export function normalizeArticleSlug(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[\u200c\u200b]/g, "-")
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return cleaned.slice(0, 220);
}

export function stripHtmlTags(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function estimateReadTimeMinutes(html: string): number {
  const text = stripHtmlTags(html);
  if (!text) {
    return 1;
  }

  const wordCount = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.min(120, Math.ceil(wordCount / 180)));
}

export function generateExcerptFromHtml(html: string, maxLength = 180): string {
  const text = stripHtmlTags(html);
  if (text.length <= maxLength) {
    return text;
  }

  return `${text.slice(0, maxLength).trimEnd()}...`;
}

export function sanitizeArticleHtml(dirtyHtml: string): string {
  return sanitizeHtml(dirtyHtml, {
    allowedTags: [
      "h1",
      "h2",
      "h3",
      "h4",
      "p",
      "br",
      "strong",
      "b",
      "em",
      "i",
      "u",
      "s",
      "blockquote",
      "ul",
      "ol",
      "li",
      "code",
      "pre",
      "hr",
      "a",
      "img",
    ],
    allowedAttributes: {
      a: ["href", "target", "rel"],
      img: ["src", "alt", "title"],
      h1: ["style"],
      h2: ["style"],
      h3: ["style"],
      h4: ["style"],
      p: ["style"],
      blockquote: ["style"],
    },
    allowedStyles: {
      "*": {
        "text-align": [/^(left|right|center|justify|start|end)$/],
      },
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: {
      img: ["http", "https"],
    },
    allowProtocolRelative: false,
    transformTags: {
      a: (tagName, attribs) => {
        const href = attribs.href ?? "";
        const isExternal = /^https?:\/\//i.test(href);
        return {
          tagName,
          attribs: {
            ...attribs,
            ...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {}),
          },
        };
      },
    },
  });
}

export function getArticleActionErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof v.ValiError) {
    return error.issues[0]?.message ?? fallback;
  }

  if (typeof error === "object" && error !== null) {
    const code = "code" in error ? (error as { code?: unknown }).code : undefined;
    if (code === "23505") {
      return "مقاله‌ای با این اسلاگ قبلاً ثبت شده است. لطفاً اسلاگ دیگری انتخاب کنید.";
    }
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return fallback;
}
