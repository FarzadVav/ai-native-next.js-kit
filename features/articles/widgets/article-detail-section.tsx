import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRightIcon, CalendarIcon, ClockIcon, SparklesIcon, UserIcon } from "lucide-react";

import Flex from "@/shared/ui/flex";
import Grid from "@/shared/ui/grid";
import Text from "@/shared/ui/text";
import Spacer from "@/shared/ui/spacer";
import Container from "@/shared/ui/container";
import { Badge } from "@/shared/ui/badge";
import LinkButton from "@/shared/ui/link-button";
import { Separator } from "@/shared/ui/separator";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { getPublishedArticleBySlug } from "../functions/articles.get-by-slug.function";
import { listPublishedArticles } from "../functions/articles.list-published.function";
import { formatReadTime, sanitizeArticleHtml } from "../articles.helpers";
import ArticleCover from "./article-cover";

const DATE_FORMATTER = new Intl.DateTimeFormat("fa-IR", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

type ArticleDetailSectionProps = {
  params: Promise<{ slug: string }>;
};

async function ArticleDetailSection({ params }: ArticleDetailSectionProps) {
  const { slug: rawSlug } = await params;
  const decodedSlug = decodeURIComponent(rawSlug);

  const [articleResult, recentResult] = await Promise.all([
    getPublishedArticleBySlug(decodedSlug),
    listPublishedArticles({ limit: 4 }),
  ]);

  if (!articleResult.success || !articleResult.data) {
    notFound();
  }

  const article = articleResult.data;
  const safeHtml = sanitizeArticleHtml(article.content);
  const publishedDate = article.publishedAt ?? article.createdAt;
  const related = (recentResult.success ? (recentResult.data ?? []) : [])
    .filter((item) => item.id !== article.id)
    .slice(0, 3);

  return (
    <Flex direction="col" gap="lg" alignItems="stretch">
      <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="sm">
        <LinkButton href="/articles" variant="ghost" size="sm">
          <ArrowRightIcon className="size-4" aria-hidden="true" />
          بازگشت به لیست مقالات
        </LinkButton>

        <Badge variant="outline">{article.category}</Badge>
      </Flex>

      <Card className="overflow-hidden pt-0">
        <ArticleCover
          title={article.title}
          imageUrl={article.imageUrl}
          category={article.category}
          size="hero"
        />

        <CardHeader className="pt-space-lg">
          <Text variant="heading" render="h1">
            {article.title}
          </Text>

          {article.excerpt ? <Text variant="sub-text">{article.excerpt}</Text> : null}

          <Spacer size="sm" />

          <Flex alignItems="center" gap="md" wrap="wrap">
            <Flex alignItems="center" gap="sm">
              <CalendarIcon className="text-muted-foreground size-4" aria-hidden="true" />
              <Text variant="sub-text" inline>
                {DATE_FORMATTER.format(new Date(publishedDate))}
              </Text>
            </Flex>

            <Flex alignItems="center" gap="sm">
              <ClockIcon className="text-muted-foreground size-4" aria-hidden="true" />
              <Text variant="sub-text" inline>
                {formatReadTime(article.readTimeMinutes)}
              </Text>
            </Flex>

            {article.authorName ? (
              <Flex alignItems="center" gap="sm">
                <UserIcon className="text-muted-foreground size-4" aria-hidden="true" />
                <Text variant="sub-text" inline>
                  {article.authorName}
                </Text>
              </Flex>
            ) : null}
          </Flex>
        </CardHeader>

        <Separator />

        <CardContent className="py-space-lg">
          <Container className="article-prose" dangerouslySetInnerHTML={{ __html: safeHtml }} />
        </CardContent>
      </Card>

      <Card className="border-primary/30">
        <CardContent>
          <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="md">
            <Flex direction="col" gap="sm">
              <Text variant="title">آماده خرید سریع استارز تلگرام هستید؟</Text>
              <Text variant="sub-text">
                با نرخ لحظه‌ای دلار و تحویل آنی، بدون نیاز به رمز عبور حساب تلگرام
              </Text>
            </Flex>
            <LinkButton href="/#buy-stars" size="lg">
              <SparklesIcon className="size-4" aria-hidden="true" />
              خرید استارز
            </LinkButton>
          </Flex>
        </CardContent>
      </Card>

      {related.length > 0 ? (
        <Flex direction="col" gap="md" alignItems="stretch">
          <Text variant="title">مقالات پیشنهادی</Text>
          <Grid cols={{ base: 1, mobile: 2, tablet: 3 }} gap="md">
            {related.map((item) => (
              <Card key={item.id} className="overflow-hidden pt-0">
                <Link href={`/articles/${encodeURIComponent(item.slug)}`}>
                  <ArticleCover
                    title={item.title}
                    imageUrl={item.imageUrl}
                    category={item.category}
                  />
                </Link>
                <CardHeader>
                  <Link href={`/articles/${encodeURIComponent(item.slug)}`}>
                    <CardTitle className="hover:text-primary leading-snug transition-colors">
                      {item.title}
                    </CardTitle>
                  </Link>
                </CardHeader>
              </Card>
            ))}
          </Grid>
        </Flex>
      ) : null}
    </Flex>
  );
}

export default ArticleDetailSection;
