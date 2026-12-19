import { Suspense } from "react";

import Flex from "@/shared/ui/flex";
import Text from "@/shared/ui/text";
import { Badge } from "@/shared/ui/badge";
import Container from "@/shared/ui/container";
import PageWrapper from "@/shared/ui/page-wrapper";
import { Card, CardContent } from "@/shared/ui/card";
import ArticlesCatalogSection from "@/features/articles/widgets/articles-catalog-section";

type ArticlesPageProps = {
  searchParams: Promise<{ q?: string; sort?: string; category?: string }>;
};

function ArticlesPage({ searchParams }: ArticlesPageProps) {
  return (
    <PageWrapper withHeaderHeight>
      <Container width="desktop" withPadding withSpacing="y">
        <div className="text-center">
          <Flex direction="col" alignItems="center" gap="md">
            <Badge variant="outline">وبلاگ و راهنمای گت استارز</Badge>
            <Text variant="heading" render="h1">
              مقالات و آموزش‌های استارز تلگرام
            </Text>
            <Text variant="sub-text">
              جستجو و مطالعه راهنماهای تخصصی درباره خرید امن، کاربردها و اکوسیستم تلگرام
            </Text>
          </Flex>
        </div>

        <Suspense
          fallback={
            <Card>
              <CardContent>
                <Text variant="sub-text">در حال بارگذاری مقالات...</Text>
              </CardContent>
            </Card>
          }
        >
          <ArticlesCatalogSection searchParams={searchParams} />
        </Suspense>
      </Container>
    </PageWrapper>
  );
}

export default ArticlesPage;
