"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";

import { createLogger } from "@/services/logging/logging";
import { articlesRepository } from "@/features/articles/articles.repository";
import { getArticleActionErrorMessage } from "@/features/articles/articles.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type {
  AdminArticlesSummaryDTO,
  ArticleDTO,
  ArticleListItemDTO,
  CreateArticleInput,
  UpdateArticleInput,
} from "@/features/articles/articles.types";

export async function getAdminArticles(): Promise<ServerFunctionResult<ArticleListItemDTO[]>> {
  const log = createLogger("articles", "admin");

  try {
    const articles = await articlesRepository.adminListArticles();
    return {
      success: true,
      message: "لیست مقالات دریافت شد.",
      data: articles,
    };
  } catch (error) {
    unstable_rethrow(error);
    log.error("Admin get articles failed", error);
    return {
      success: false,
      message: getArticleActionErrorMessage(error, "امکان دریافت لیست مقالات وجود نداشت."),
    };
  }
}

export async function getAdminArticlesSummary(): Promise<
  ServerFunctionResult<AdminArticlesSummaryDTO>
> {
  const log = createLogger("articles", "admin");

  try {
    const summary = await articlesRepository.adminGetArticlesSummary();
    return {
      success: true,
      message: "خلاصه مقالات دریافت شد.",
      data: summary,
    };
  } catch (error) {
    unstable_rethrow(error);
    log.error("Admin get articles summary failed", error);
    return {
      success: false,
      message: getArticleActionErrorMessage(error, "امکان دریافت خلاصه مقالات وجود نداشت."),
    };
  }
}

export async function getAdminArticleById(
  articleId: string,
): Promise<ServerFunctionResult<ArticleDTO | null>> {
  const log = createLogger("articles", "admin");

  try {
    const record = await articlesRepository.adminFindArticleById(articleId);
    return {
      success: true,
      message: record ? "مقاله دریافت شد." : "مقاله یافت نشد.",
      data: record,
    };
  } catch (error) {
    unstable_rethrow(error);
    log.error("Admin get article by id failed", error, { articleId });
    return {
      success: false,
      message: getArticleActionErrorMessage(error, "امکان دریافت مقاله وجود نداشت."),
    };
  }
}

export async function createAdminArticle(
  input: CreateArticleInput,
): Promise<ServerFunctionResult<ArticleDTO>> {
  const log = createLogger("articles", "admin");

  try {
    const created = await articlesRepository.adminCreateArticle(input);
    revalidatePath("/");
    revalidatePath("/articles");
    revalidatePath(`/articles/${created.slug}`);
    revalidatePath("/admin");
    revalidatePath("/admin/articles");

    return {
      success: true,
      message: created.isPublished
        ? `مقاله «${created.title}» با موفقیت منتشر شد.`
        : `پیش‌نویس «${created.title}» ذخیره شد.`,
      data: created,
    };
  } catch (error) {
    unstable_rethrow(error);
    log.error("Admin create article failed", error);
    return {
      success: false,
      message: getArticleActionErrorMessage(error, "امکان ثبت مقاله وجود نداشت."),
    };
  }
}

export async function updateAdminArticle(
  input: UpdateArticleInput,
): Promise<ServerFunctionResult<ArticleDTO>> {
  const log = createLogger("articles", "admin");

  try {
    const updated = await articlesRepository.adminUpdateArticle(input);
    revalidatePath("/");
    revalidatePath("/articles");
    revalidatePath(`/articles/${updated.slug}`);
    revalidatePath("/admin");
    revalidatePath("/admin/articles");
    revalidatePath("/admin/articles/new");

    return {
      success: true,
      message: `مقاله «${updated.title}» با موفقیت به‌روزرسانی شد.`,
      data: updated,
    };
  } catch (error) {
    unstable_rethrow(error);
    log.error("Admin update article failed", error, { articleId: input.id });
    return {
      success: false,
      message: getArticleActionErrorMessage(error, "امکان ویرایش مقاله وجود نداشت."),
    };
  }
}

export async function deleteAdminArticle(articleId: string): Promise<ServerFunctionResult> {
  const log = createLogger("articles", "admin");

  try {
    await articlesRepository.adminDeleteArticle(articleId);
    revalidatePath("/");
    revalidatePath("/articles");
    revalidatePath("/admin");
    revalidatePath("/admin/articles");

    return {
      success: true,
      message: "مقاله با موفقیت حذف شد.",
    };
  } catch (error) {
    unstable_rethrow(error);
    log.error("Admin delete article failed", error, { articleId });
    return {
      success: false,
      message: getArticleActionErrorMessage(error, "امکان حذف مقاله وجود نداشت."),
    };
  }
}
