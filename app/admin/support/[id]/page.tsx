import { Suspense } from "react";

import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import Container from "@/shared/ui/container";
import PageWrapper from "@/shared/ui/page-wrapper";
import { Card, CardContent } from "@/shared/ui/card";
import { createLogger } from "@/services/logging/logging";
import AuthGuard from "@/features/user/providers/auth-guard";
import AdminSupportDetailSection from "@/features/support/widgets/admin-support-detail-section";

type AdminSupportDetailPageProps = {
  params: Promise<{ id: string }>;
};

function AdminSupportDetailPage({ params }: AdminSupportDetailPageProps) {
  return (
    <AuthGuard redirect="/" allowedRoles={["admin"]}>
      {(session) => {
        createLogger("support", session).info("Admin support detail page rendered");

        return (
          <PageWrapper withHeaderHeight>
            <Container withPadding withSpacing="y" width="tablet">
              <Flex direction="col" gap="sm">
                <Text variant="heading" render="h1">
                  جزئیات تیکت پشتیبانی
                </Text>
                <Text variant="sub-text">
                  مشاهده گفتگو، اطلاعات سفارش و پرداخت سنجاق‌شده و ارسال پاسخ به مشتری
                </Text>
              </Flex>

              <Suspense
                fallback={
                  <Card>
                    <CardContent>
                      <Text variant="sub-text">در حال بارگذاری جزئیات تیکت...</Text>
                    </CardContent>
                  </Card>
                }
              >
                <AdminSupportDetailSection params={params} currentUserId={session.id} />
              </Suspense>
            </Container>
          </PageWrapper>
        );
      }}
    </AuthGuard>
  );
}

export default AdminSupportDetailPage;
