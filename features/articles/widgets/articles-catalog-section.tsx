import Link from "next/link";
import { ArrowLeftIcon, ClockIcon } from "lucide-react";

import Flex from "@/shared/ui/flex";
import Grid from "@/shared/ui/grid";
import Text from "@/shared/ui/text";
import Spacer from "@/shared/ui/spacer";
import LinkButton from "@/shared/ui/link-button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/shared/ui/card";
import {
  listPublishedArticleCategories,
  listPublishedArticles,
} from "../functions/articles.list-published.function";
import { formatReadTime } from "../articles.helpers";
import type { ArticleSortOption } from "../articles.types";
import ArticleCover from "./article-cover";
import ArticlesSearchBar from "./articles-search-bar";

const DATE_FORMATTER = new Intl.DateTimeFormat("fa-IR", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

function parseSort(raw: string | undefined): ArticleSortOption {
  if (raw === "oldest" || raw === "title" || raw === "read_time") {
    return raw;
  }
  return "newest";
}

type ArticlesCatalogSectionProps = {
  searchParams: Promise<{ q?: string; sort?: string; category?: string }>;
};

async function ArticlesCatalogSection({ searchParams }: ArticlesCatalogSectionProps) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim() : "";
  const sort = parseSort(params.sort);
  const category = typeof params.category === "string" ? params.category.trim() : "";

  const [articlesResult, categoriesResult] = await Promise.all([
    listPublishedArticles({
      query,
      sort,
      category: category || undefined,
    }),
    listPublishedArticleCategories(),
  ]);

  const articles = articlesResult.success ? (articlesResult.data ?? []) : [];
  const categories = categoriesResult.success ? (categoriesResult.data ?? []) : [];

  return (
    <Flex direction="col" gap="lg" alignItems="stretch">
      <ArticlesSearchBar
        initialQuery={query}
        initialSort={sort}
        initialCategory={category}
        categories={categories}
      />

      {!articlesResult.success ? (
        <Card>
          <CardContent>
            <Text variant="sub-text">{articlesResult.message}</Text>
          </CardContent>
        </Card>
      ) : articles.length === 0 ? (
        <Card>
          <CardContent>
            <Flex direction="col" alignItems="center" gap="sm">
              <Text variant="title">مقاله‌ای پیدا نشد</Text>
              <Text variant="sub-text">
                {query || category
                  ? "با عبارت یا فیلتر دیگری دوباره جستجو کنید."
                  : "هنوز مقاله‌ای منتشر نشده است."}
              </Text>
              {query || category ? (
                <LinkButton href="/articles" variant="outline" size="sm">
                  مشاهده همه مقالات
                </LinkButton>
              ) : null}
            </Flex>
          </CardContent>
        </Card>
      ) : (
        <>
          <Text variant="sub-text">{articles.length} مقاله یافت شد</Text>

          <Grid cols={{ base: 1, mobile: 2, tablet: 3 }} gap="lg">
            {articles.map((article) => {
              const publishedDate = article.publishedAt ?? article.createdAt;
              return (
                <Card key={article.id} className="h-full justify-between overflow-hidden pt-0">
                  <div>
                    <Link href={`/articles/${encodeURIComponent(article.slug)}`}>
                      <ArticleCover
                        title={article.title}
                        imageUrl={article.imageUrl}
                        category={article.category}
                      />
                    </Link>

                    <Spacer size="md" />

                    <CardHeader>
                      <Link href={`/articles/${encodeURIComponent(article.slug)}`}>
                        <CardTitle className="hover:text-primary leading-snug transition-colors">
                          {article.title}
                        </CardTitle>
                      </Link>
                    </CardHeader>

                    <Spacer size="sm" />

                    <CardContent>
                      <Text variant="sub-text">{article.excerpt}</Text>
                    </CardContent>
                  </div>

                  <CardFooter className="pt-space-md gap-space-sm flex-wrap justify-between border-t">
                    <Flex alignItems="center" gap="sm" wrap="wrap">
                      <ClockIcon className="text-muted-foreground size-3.5" aria-hidden="true" />
                      <Text variant="sub-text" inline>
                        {formatReadTime(article.readTimeMinutes)}
                      </Text>
                      <Text variant="sub-text" inline>
                        • {DATE_FORMATTER.format(new Date(publishedDate))}
                      </Text>
                    </Flex>

                    <LinkButton
                      href={`/articles/${encodeURIComponent(article.slug)}`}
                      variant="ghost"
                      size="sm"
                    >
                      مطالعه
                      <ArrowLeftIcon className="size-3.5" aria-hidden="true" />
                    </LinkButton>
                  </CardFooter>
                </Card>
              );
            })}
          </Grid>
        </>
      )}
    </Flex>
  );
}

export default ArticlesCatalogSection;
