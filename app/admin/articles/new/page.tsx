import { Suspense } from "react";

import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import Container from "@/shared/ui/container";
import PageWrapper from "@/shared/ui/page-wrapper";
import { Card, CardContent } from "@/shared/ui/card";
import AuthGuard from "@/features/user/providers/auth-guard";
import AdminArticleEditor from "@/features/articles/widgets/admin-article-editor";

type AdminNewArticlePageProps = {
  searchParams: Promise<{ editId?: string }>;
};

async function AdminNewArticleContent({
  searchParams,
  currentUserId,
}: {
  searchParams: Promise<{ editId?: string }>;
  currentUserId: string;
}) {
  const params = await searchParams;
  const editId = typeof params.editId === "string" ? params.editId : undefined;

  return <AdminArticleEditor editId={editId} currentUserId={currentUserId} />;
}

function AdminNewArticlePage({ searchParams }: AdminNewArticlePageProps) {
  return (
    <AuthGuard redirect="/" allowedRoles={["admin"]}>
      {(session) => (
        <PageWrapper withHeaderHeight>
          <Container withPadding withSpacing="y" width="tablet">
            <Flex direction="col" gap="sm">
              <Text variant="heading" render="h1">
                ویرایشگر مقاله
              </Text>
              <Text variant="sub-text">ایجاد یا ویرایش مقاله با ویرایشگر متن پیشرفته</Text>
            </Flex>

            <Suspense
              fallback={
                <Card>
                  <CardContent>
                    <Text variant="sub-text">در حال بارگذاری فرم مقاله...</Text>
                  </CardContent>
                </Card>
              }
            >
              <AdminNewArticleContent searchParams={searchParams} currentUserId={session.id} />
            </Suspense>
          </Container>
        </PageWrapper>
      )}
    </AuthGuard>
  );
}

export default AdminNewArticlePage;
