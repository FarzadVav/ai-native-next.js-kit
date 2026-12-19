"use server";

import { unstable_rethrow } from "next/navigation";

import { createLogger } from "@/services/logging/logging";
import { articlesRepository } from "../articles.repository";
import { getArticleActionErrorMessage } from "../articles.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type { ArticleDTO } from "../articles.types";

export async function getPublishedArticleBySlug(
  slug: string,
): Promise<ServerFunctionResult<ArticleDTO | null>> {
  const log = createLogger("articles", "public");

  try {
    const record = await articlesRepository.findPublishedBySlug(slug);
    return {
      success: true,
      message: record ? "مقاله دریافت شد." : "مقاله یافت نشد.",
      data: record,
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getArticleActionErrorMessage(error, "امکان دریافت مقاله وجود نداشت.");
    log.error("Failed to fetch published article by slug", error, { slug });
    return {
      success: false,
      message,
    };
  }
}
