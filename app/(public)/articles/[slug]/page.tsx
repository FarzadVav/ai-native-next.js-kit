import { Suspense } from "react";

import Text from "@/shared/ui/text";
import Container from "@/shared/ui/container";
import PageWrapper from "@/shared/ui/page-wrapper";
import { Card, CardContent } from "@/shared/ui/card";
import ArticleDetailSection from "@/features/articles/widgets/article-detail-section";

type ArticleDetailPageProps = {
  params: Promise<{ slug: string }>;
};

function ArticleDetailPage({ params }: ArticleDetailPageProps) {
  return (
    <PageWrapper withHeaderHeight>
      <Container width="tablet" withPadding withSpacing="y">
        <Suspense
          fallback={
            <Card>
              <CardContent>
                <Text variant="sub-text">در حال بارگذاری مقاله...</Text>
              </CardContent>
            </Card>
          }
        >
          <ArticleDetailSection params={params} />
        </Suspense>
      </Container>
    </PageWrapper>
  );
}

export default ArticleDetailPage;
