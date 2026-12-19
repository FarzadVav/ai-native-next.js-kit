import * as v from "valibot";
import { and, asc, count, desc, eq, ilike, or, sql } from "drizzle-orm";

import { db } from "@/services/db/db";
import { user } from "@/features/user/user.table";
import { userRepository } from "@/features/user/user.repository";
import { createLogger, type AppLogger } from "@/services/logging/logging";
import type { UserSession } from "@/features/user/user.types";
import { article } from "./articles.table";
import { ArticleFormSchema, ArticleIdSchema, ArticleSlugSchema } from "./articles.schemas";
import {
  estimateReadTimeMinutes,
  generateExcerptFromHtml,
  normalizeArticleSlug,
  sanitizeArticleHtml,
  stripHtmlTags,
} from "./articles.helpers";
import type {
  AdminArticlesSummaryDTO,
  ArticleDTO,
  ArticleListItemDTO,
  CreateArticleInput,
  ListPublishedArticlesInput,
  UpdateArticleInput,
} from "./articles.types";

const articleListSelectColumns = {
  id: article.id,
  title: article.title,
  slug: article.slug,
  imageUrl: article.imageUrl,
  excerpt: article.excerpt,
  category: article.category,
  readTimeMinutes: article.readTimeMinutes,
  isPublished: article.isPublished,
  publishedAt: article.publishedAt,
  authorId: article.authorId,
  authorName: user.name,
  createdAt: article.createdAt,
  updatedAt: article.updatedAt,
};

const articleDetailSelectColumns = {
  ...articleListSelectColumns,
  content: article.content,
};

function resolveUniqueSlugCandidate(rawSlug: string | undefined, title: string): string {
  const fromSlug = rawSlug ? normalizeArticleSlug(rawSlug) : "";
  if (fromSlug.length > 0) {
    return fromSlug;
  }

  const fromTitle = normalizeArticleSlug(title);
  if (fromTitle.length > 0) {
    return fromTitle;
  }

  return `article-${crypto.randomUUID().slice(0, 8)}`;
}

export interface IArticlesRepository {
  listPublished(input?: ListPublishedArticlesInput): Promise<ArticleListItemDTO[]>;
  listPublishedCategories(): Promise<string[]>;
  findPublishedBySlug(slug: string): Promise<ArticleDTO | null>;

  // Admin article management
  adminListArticles(): Promise<ArticleListItemDTO[]>;
  adminGetArticlesSummary(): Promise<AdminArticlesSummaryDTO>;
  adminFindArticleById(articleId: string): Promise<ArticleDTO | null>;
  adminCreateArticle(input: CreateArticleInput): Promise<ArticleDTO>;
  adminUpdateArticle(input: UpdateArticleInput): Promise<ArticleDTO>;
  adminDeleteArticle(articleId: string): Promise<void>;
}

export class ArticlesRepository implements IArticlesRepository {
  public async listPublished(input?: ListPublishedArticlesInput): Promise<ArticleListItemDTO[]> {
    const log = createLogger("articles", "public");
    const query = input?.query?.trim() ?? "";
    const category = input?.category?.trim() ?? "";
    const sort = input?.sort ?? "newest";
    const limit = input?.limit && input.limit > 0 ? Math.min(input.limit, 100) : undefined;

    const conditions = [eq(article.isPublished, true)];

    if (category.length > 0 && category !== "all") {
      conditions.push(eq(article.category, category));
    }

    if (query.length > 0) {
      const pattern = `%${query}%`;
      const searchCondition = or(
        ilike(article.title, pattern),
        ilike(article.excerpt, pattern),
        ilike(article.category, pattern),
        ilike(article.content, pattern),
      );
      if (searchCondition) {
        conditions.push(searchCondition);
      }
    }

    const orderBy =
      sort === "oldest"
        ? [asc(article.publishedAt), asc(article.createdAt)]
        : sort === "title"
          ? [asc(article.title), desc(article.publishedAt)]
          : sort === "read_time"
            ? [asc(article.readTimeMinutes), desc(article.publishedAt)]
            : [desc(article.publishedAt), desc(article.createdAt)];

    const baseQuery = db
      .select(articleListSelectColumns)
      .from(article)
      .leftJoin(user, eq(article.authorId, user.id))
      .where(and(...conditions))
      .orderBy(...orderBy);

    const rows = limit ? await baseQuery.limit(limit) : await baseQuery;
    log.debug("Listed published articles", {
      count: rows.length,
      sort,
      hasQuery: query.length > 0,
    });
    return rows;
  }

  public async listPublishedCategories(): Promise<string[]> {
    const rows = await db
      .selectDistinct({ category: article.category })
      .from(article)
      .where(eq(article.isPublished, true))
      .orderBy(asc(article.category));

    return rows.map((row) => row.category).filter((item) => item.trim().length > 0);
  }

  public async findPublishedBySlug(slug: string): Promise<ArticleDTO | null> {
    const log = createLogger("articles", "public");
    const parsedSlug = v.parse(ArticleSlugSchema, slug);

    const [row] = await db
      .select(articleDetailSelectColumns)
      .from(article)
      .leftJoin(user, eq(article.authorId, user.id))
      .where(and(eq(article.slug, parsedSlug), eq(article.isPublished, true)))
      .limit(1);

    log.debug("Looked up published article by slug", { slug: parsedSlug, found: Boolean(row) });
    return row ?? null;
  }

  public async adminListArticles(): Promise<ArticleListItemDTO[]> {
    const { log } = await this.requireAdminContext();

    const rows = await db
      .select(articleListSelectColumns)
      .from(article)
      .leftJoin(user, eq(article.authorId, user.id))
      .orderBy(desc(article.createdAt));

    log.debug("Admin listed articles", { count: rows.length });
    return rows;
  }

  public async adminGetArticlesSummary(): Promise<AdminArticlesSummaryDTO> {
    const { log } = await this.requireAdminContext();

    const [row] = await db
      .select({
        totalArticles: count(),
        publishedArticles: sql<number>`count(*) filter (where ${article.isPublished} = true)::int`,
        draftArticles: sql<number>`count(*) filter (where ${article.isPublished} = false)::int`,
      })
      .from(article);

    const summary: AdminArticlesSummaryDTO = {
      totalArticles: Number(row?.totalArticles ?? 0),
      publishedArticles: Number(row?.publishedArticles ?? 0),
      draftArticles: Number(row?.draftArticles ?? 0),
    };

    log.debug("Admin retrieved articles summary", summary);
    return summary;
  }

  public async adminFindArticleById(articleId: string): Promise<ArticleDTO | null> {
    const { log } = await this.requireAdminContext();
    const parsedId = v.parse(ArticleIdSchema, articleId);

    const [row] = await db
      .select(articleDetailSelectColumns)
      .from(article)
      .leftJoin(user, eq(article.authorId, user.id))
      .where(eq(article.id, parsedId))
      .limit(1);

    log.debug("Admin looked up article by id", { articleId: parsedId, found: Boolean(row) });
    return row ?? null;
  }

  public async adminCreateArticle(input: CreateArticleInput): Promise<ArticleDTO> {
    const { session, log } = await this.requireAdminContext();
    const parsed = v.parse(ArticleFormSchema, {
      title: input.title,
      slug: input.slug ?? "",
      imageUrl: input.imageUrl ?? "",
      excerpt: input.excerpt ?? "",
      category: input.category ?? "عمومی",
      readTimeMinutes: input.readTimeMinutes ?? estimateReadTimeMinutes(input.content),
      content: input.content,
      isPublished: input.isPublished,
    });

    const sanitizedContent = sanitizeArticleHtml(parsed.content);
    if (stripHtmlTags(sanitizedContent).length < 5) {
      throw new Error("محتوای متنی مقاله بسیار کوتاه است.");
    }

    const slug = resolveUniqueSlugCandidate(parsed.slug, parsed.title);
    const excerpt = parsed.excerpt || generateExcerptFromHtml(sanitizedContent);
    const category = parsed.category || "عمومی";
    const publishedAt = parsed.isPublished ? new Date() : null;

    const [created] = await db
      .insert(article)
      .values({
        id: crypto.randomUUID(),
        title: parsed.title,
        slug,
        imageUrl: parsed.imageUrl,
        excerpt,
        content: sanitizedContent,
        category,
        readTimeMinutes: parsed.readTimeMinutes,
        isPublished: parsed.isPublished,
        publishedAt,
        authorId: session.user.id,
      })
      .returning({ id: article.id });

    const detail = await this.adminFindArticleById(created.id);
    if (!detail) {
      throw new Error("خطا در بازیابی مقاله ایجادشده.");
    }

    log.info("Admin created article", {
      articleId: detail.id,
      slug: detail.slug,
      isPublished: detail.isPublished,
    });
    return detail;
  }

  public async adminUpdateArticle(input: UpdateArticleInput): Promise<ArticleDTO> {
    const { log } = await this.requireAdminContext();
    const parsedId = v.parse(ArticleIdSchema, input.id);
    const parsed = v.parse(ArticleFormSchema, {
      title: input.title,
      slug: input.slug ?? "",
      imageUrl: input.imageUrl ?? "",
      excerpt: input.excerpt ?? "",
      category: input.category ?? "عمومی",
      readTimeMinutes: input.readTimeMinutes ?? estimateReadTimeMinutes(input.content),
      content: input.content,
      isPublished: input.isPublished,
    });

    const [existing] = await db
      .select({
        id: article.id,
        isPublished: article.isPublished,
        publishedAt: article.publishedAt,
      })
      .from(article)
      .where(eq(article.id, parsedId))
      .limit(1);

    if (!existing) {
      log.warn("Admin update target article not found", { articleId: parsedId });
      throw new Error("مقاله یافت نشد.");
    }

    const sanitizedContent = sanitizeArticleHtml(parsed.content);
    if (stripHtmlTags(sanitizedContent).length < 5) {
      throw new Error("محتوای متنی مقاله بسیار کوتاه است.");
    }

    const slug = resolveUniqueSlugCandidate(parsed.slug, parsed.title);
    const excerpt = parsed.excerpt || generateExcerptFromHtml(sanitizedContent);
    const category = parsed.category || "عمومی";
    const publishedAt = parsed.isPublished ? (existing.publishedAt ?? new Date()) : null;

    await db
      .update(article)
      .set({
        title: parsed.title,
        slug,
        imageUrl: parsed.imageUrl,
        excerpt,
        content: sanitizedContent,
        category,
        readTimeMinutes: parsed.readTimeMinutes,
        isPublished: parsed.isPublished,
        publishedAt,
      })
      .where(eq(article.id, parsedId));

    const updated = await this.adminFindArticleById(parsedId);
    if (!updated) {
      throw new Error("مقاله یافت نشد.");
    }

    log.info("Admin updated article", {
      articleId: updated.id,
      slug: updated.slug,
      isPublished: updated.isPublished,
    });
    return updated;
  }

  public async adminDeleteArticle(articleId: string): Promise<void> {
    const { log } = await this.requireAdminContext();
    const parsedId = v.parse(ArticleIdSchema, articleId);

    const [deleted] = await db
      .delete(article)
      .where(eq(article.id, parsedId))
      .returning({ id: article.id });

    if (!deleted) {
      log.warn("Admin delete target article not found", { articleId: parsedId });
      throw new Error("مقاله یافت نشد.");
    }

    log.info("Admin deleted article", { articleId: deleted.id });
  }

  private async requireAdminContext(): Promise<{ session: UserSession; log: AppLogger }> {
    const session = await userRepository.requireAdmin();
    return {
      session,
      log: createLogger("articles", session.user),
    };
  }
}

export const articlesRepository = new ArticlesRepository();
