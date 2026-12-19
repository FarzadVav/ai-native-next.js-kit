import { Suspense } from "react";

import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import { Card, CardContent } from "@/shared/ui/card";
import Container from "@/shared/ui/container";
import PageWrapper from "@/shared/ui/page-wrapper";
import AuthGuard from "@/features/user/providers/auth-guard";
import { createLogger } from "@/services/logging/logging";
import UserPaymentsSection from "@/features/shop/widgets/user-payments-section";

function UserPaymentsPage() {
  return (
    <AuthGuard redirect="/">
      {(session) => {
        createLogger("user", session).info("User payments page rendered");

        return (
          <PageWrapper withHeaderHeight>
            <Container withPadding withSpacing="y" width="tablet">
              <Flex direction="col" gap="sm">
                <Text variant="heading" render="h1">
                  پرداخت‌های من
                </Text>
                <Text variant="sub-text">
                  مشاهده تاریخچه کامل تراکنش‌های بانکی، کدهای پیگیری و وضعیت پرداخت‌ها
                </Text>
              </Flex>

              <Suspense
                fallback={
                  <Card>
                    <CardContent>
                      <Text variant="sub-text">در حال بارگذاری پرداخت‌ها...</Text>
                    </CardContent>
                  </Card>
                }
              >
                <UserPaymentsSection userId={session.id} />
              </Suspense>
            </Container>
          </PageWrapper>
        );
      }}
    </AuthGuard>
  );
}

export default UserPaymentsPage;
