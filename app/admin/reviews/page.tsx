import { Suspense } from "react";

import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import Container from "@/shared/ui/container";
import PageWrapper from "@/shared/ui/page-wrapper";
import { Card, CardContent } from "@/shared/ui/card";
import { createLogger } from "@/services/logging/logging";
import AuthGuard from "@/features/user/providers/auth-guard";
import AdminReviewsSection from "@/features/reviews/widgets/admin-reviews-section";

function AdminReviewsPage() {
  return (
    <AuthGuard redirect="/" allowedRoles={["admin"]}>
      {(session) => {
        createLogger("reviews", session).info("Admin reviews page rendered");

        return (
          <PageWrapper withHeaderHeight>
            <Container withPadding withSpacing="y" width="tablet">
              <Flex direction="col" gap="sm">
                <Text variant="heading" render="h1">
                  مدیریت نظرات مشتریان
                </Text>
                <Text variant="sub-text">تایید، ویرایش و حذف دیدگاه‌های ثبت‌شده توسط خریداران</Text>
              </Flex>

              <Suspense
                fallback={
                  <Card>
                    <CardContent>
                      <Text variant="sub-text">در حال بارگذاری نظرات...</Text>
                    </CardContent>
                  </Card>
                }
              >
                <AdminReviewsSection currentUserId={session.id} />
              </Suspense>
            </Container>
          </PageWrapper>
        );
      }}
    </AuthGuard>
  );
}

export default AdminReviewsPage;
