import { Suspense } from "react";
import { ArrowLeftIcon } from "lucide-react";

import Flex from "@/shared/ui/flex";
import Text from "@/shared/ui/text";
import Spacer from "@/shared/ui/spacer";
import { Badge } from "@/shared/ui/badge";
import Container from "@/shared/ui/container";
import LinkButton from "@/shared/ui/link-button";
import { Card, CardContent } from "@/shared/ui/card";
import { listPublishedArticles } from "@/features/articles/functions/articles.list-published.function";
import ArticlesCarousel from "./articles-carousel";

async function ArticlesSectionContent() {
  const result = await listPublishedArticles({ limit: 6, sort: "newest" });
  const articles = result.success ? (result.data ?? []) : [];

  if (articles.length === 0) {
    return (
      <Card>
        <CardContent>
          <Flex direction="col" alignItems="center" gap="sm">
            <Text variant="sub-text">
              {result.success
                ? "هنوز مقاله‌ای منتشر نشده است. به زودی مطالب جدید اضافه می‌شوند."
                : result.message}
            </Text>
          </Flex>
        </CardContent>
      </Card>
    );
  }

  return <ArticlesCarousel articles={articles} />;
}

function ArticlesSection() {
  return (
    <section id="articles" aria-labelledby="articles-heading">
      <Container width="desktop" withPadding>
        <div className="text-center">
          <Flex direction="col" alignItems="center" gap="md">
            <Badge variant="outline">وبلاگ و راهنما</Badge>
            <Text id="articles-heading" variant="heading" render="h2">
              جدیدترین مقالات گت استارز
            </Text>
            <Text variant="sub-text">
              ۶ مقاله اخیر درباره استارز تلگرام، امنیت خرید، مینی‌اپ‌ها و کسب درآمد از کانال‌ها
            </Text>
          </Flex>
        </div>

        <Spacer size="lg" />

        <Suspense
          fallback={
            <Card>
              <CardContent>
                <Text variant="sub-text">در حال بارگذاری مقالات...</Text>
              </CardContent>
            </Card>
          }
        >
          <ArticlesSectionContent />
        </Suspense>

        <Spacer size="lg" />

        <Flex justifyBetween="center">
          <LinkButton href="/articles" variant="outline" size="lg">
            مشاهده همه مقالات
            <ArrowLeftIcon className="size-4" aria-hidden="true" />
          </LinkButton>
        </Flex>
      </Container>
    </section>
  );
}

export default ArticlesSection;
