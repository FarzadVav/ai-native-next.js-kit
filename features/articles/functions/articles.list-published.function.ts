"use server";

import { unstable_rethrow } from "next/navigation";

import { createLogger } from "@/services/logging/logging";
import { articlesRepository } from "../articles.repository";
import { getArticleActionErrorMessage } from "../articles.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type { ArticleListItemDTO, ListPublishedArticlesInput } from "../articles.types";

export async function listPublishedArticles(
  input?: ListPublishedArticlesInput,
): Promise<ServerFunctionResult<ArticleListItemDTO[]>> {
  const log = createLogger("articles", "public");

  try {
    const articles = await articlesRepository.listPublished(input);
    return {
      success: true,
      message: "مقالات با موفقیت دریافت شدند.",
      data: articles,
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getArticleActionErrorMessage(error, "امکان دریافت مقالات وجود نداشت.");
    log.error("Failed to list published articles", error);
    return {
      success: false,
      message,
    };
  }
}

export async function listPublishedArticleCategories(): Promise<ServerFunctionResult<string[]>> {
  const log = createLogger("articles", "public");

  try {
    const categories = await articlesRepository.listPublishedCategories();
    return {
      success: true,
      message: "دسته‌بندی‌ها دریافت شدند.",
      data: categories,
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getArticleActionErrorMessage(error, "امکان دریافت دسته‌بندی‌ها وجود نداشت.");
    log.error("Failed to list article categories", error);
    return {
      success: false,
      message,
    };
  }
}
