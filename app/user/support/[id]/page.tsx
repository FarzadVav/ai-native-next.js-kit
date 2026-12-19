import { Suspense } from "react";

import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import Container from "@/shared/ui/container";
import PageWrapper from "@/shared/ui/page-wrapper";
import { Card, CardContent } from "@/shared/ui/card";
import { createLogger } from "@/services/logging/logging";
import AuthGuard from "@/features/user/providers/auth-guard";
import UserSupportDetailSection from "@/features/support/widgets/user-support-detail-section";

type UserSupportDetailPageProps = {
  params: Promise<{ id: string }>;
};

function UserSupportDetailPage({ params }: UserSupportDetailPageProps) {
  return (
    <AuthGuard redirect="/">
      {(session) => {
        createLogger("support", session).info("User support detail page rendered");

        return (
          <PageWrapper withHeaderHeight>
            <Container withPadding withSpacing="y" width="tablet">
              <Flex direction="col" gap="sm">
                <Text variant="heading" render="h1">
                  گفتگوی پشتیبانی
                </Text>
                <Text variant="sub-text">
                  مشاهده پیام‌ها، سفارش و پرداخت سنجاق‌شده و ادامه گفتگو با تیم پشتیبانی
                </Text>
              </Flex>

              <Suspense
                fallback={
                  <Card>
                    <CardContent>
                      <Text variant="sub-text">در حال بارگذاری گفتگو...</Text>
                    </CardContent>
                  </Card>
                }
              >
                <UserSupportDetailSection params={params} currentUserId={session.id} />
              </Suspense>
            </Container>
          </PageWrapper>
        );
      }}
    </AuthGuard>
  );
}

export default UserSupportDetailPage;
