export type ArticleSortOption = "newest" | "oldest" | "title" | "read_time";

export type ArticleDTO = {
  id: string;
  title: string;
  slug: string;
  imageUrl: string;
  excerpt: string;
  content: string;
  category: string;
  readTimeMinutes: number;
  isPublished: boolean;
  publishedAt: Date | null;
  authorId: string | null;
  authorName: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export type ArticleListItemDTO = Omit<ArticleDTO, "content">;

export type ListPublishedArticlesInput = {
  query?: string;
  sort?: ArticleSortOption;
  category?: string;
  limit?: number;
};

export type CreateArticleInput = {
  title: string;
  slug?: string;
  imageUrl?: string;
  excerpt?: string;
  content: string;
  category?: string;
  readTimeMinutes?: number;
  isPublished: boolean;
};

export type UpdateArticleInput = CreateArticleInput & {
  id: string;
};

export type AdminArticlesSummaryDTO = {
  totalArticles: number;
  publishedArticles: number;
  draftArticles: number;
};
