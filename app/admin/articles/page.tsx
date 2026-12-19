import { Suspense } from "react";

import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import Container from "@/shared/ui/container";
import PageWrapper from "@/shared/ui/page-wrapper";
import { Card, CardContent } from "@/shared/ui/card";
import { createLogger } from "@/services/logging/logging";
import AuthGuard from "@/features/user/providers/auth-guard";
import AdminArticlesSection from "@/features/articles/widgets/admin-articles-section";

function AdminArticlesPage() {
  return (
    <AuthGuard redirect="/" allowedRoles={["admin"]}>
      {(session) => {
        createLogger("articles", session).info("Admin articles page rendered");

        return (
          <PageWrapper withHeaderHeight>
            <Container withPadding withSpacing="y" width="tablet">
              <Flex direction="col" gap="sm">
                <Text variant="heading" render="h1">
                  مدیریت مقالات
                </Text>
                <Text variant="sub-text">انتشار، ویرایش، پیش‌نویس‌گذاری و حذف مقالات وب‌سایت</Text>
              </Flex>

              <Suspense
                fallback={
                  <Card>
                    <CardContent>
                      <Text variant="sub-text">در حال بارگذاری مقالات...</Text>
                    </CardContent>
                  </Card>
                }
              >
                <AdminArticlesSection currentUserId={session.id} />
              </Suspense>
            </Container>
          </PageWrapper>
        );
      }}
    </AuthGuard>
  );
}

export default AdminArticlesPage;
