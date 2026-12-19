import { Suspense } from "react";

import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import { Card, CardContent } from "@/shared/ui/card";
import Container from "@/shared/ui/container";
import PageWrapper from "@/shared/ui/page-wrapper";
import AuthGuard from "@/features/user/providers/auth-guard";
import { createLogger } from "@/services/logging/logging";
import NewSupportTicketSection from "@/features/support/widgets/new-support-ticket-section";

type UserNewSupportTicketPageProps = {
  searchParams: Promise<{ orderId?: string | string[]; paymentId?: string | string[] }>;
};

function UserNewSupportTicketPage({ searchParams }: UserNewSupportTicketPageProps) {
  return (
    <AuthGuard redirect="/">
      {(session) => {
        createLogger("support", session).info("User new support ticket page rendered");

        return (
          <PageWrapper withHeaderHeight>
            <Container withPadding withSpacing="y" width="mobile">
              <Flex direction="col" gap="lg" alignItems="stretch">
                <Flex direction="col" gap="sm">
                  <Text variant="heading" render="h1">
                    ثبت تیکت جدید
                  </Text>
                  <Text variant="sub-text">
                    سوال یا مشکل خود را برای تیم پشتیبانی ارسال کنید و در صورت نیاز سفارش یا پرداخت
                    مرتبط را سنجاق نمایید
                  </Text>
                </Flex>

                <Card>
                  <CardContent>
                    <Suspense
                      fallback={<Text variant="sub-text">در حال بارگذاری فرم تیکت...</Text>}
                    >
                      <NewSupportTicketSection
                        currentUserId={session.id}
                        searchParams={searchParams}
                      />
                    </Suspense>
                  </CardContent>
                </Card>
              </Flex>
            </Container>
          </PageWrapper>
        );
      }}
    </AuthGuard>
  );
}

export default UserNewSupportTicketPage;
