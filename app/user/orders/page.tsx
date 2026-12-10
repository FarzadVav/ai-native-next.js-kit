import { Suspense } from "react";

import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import { Card, CardContent } from "@/shared/ui/card";
import Container from "@/shared/ui/container";
import PageWrapper from "@/shared/ui/page-wrapper";
import AuthGuard from "@/features/user/providers/auth-guard";
import { createLogger } from "@/services/logging/logging";
import UserOrdersSection from "@/features/shop/widgets/user-orders-section";

function UserOrdersPage() {
  return (
    <AuthGuard redirect="/">
      {(session) => {
        createLogger("user", session).info("User orders page rendered");

        return (
          <PageWrapper className="h-auto">
            <Container withPadding withSpacing="y" width="tablet">
              <Flex direction="col" gap="sm">
                <Text variant="heading" render="h1">
                  My Orders
                </Text>
                <Text variant="sub-text">Review your purchases and payment status</Text>
              </Flex>

              <Suspense
                fallback={
                  <Card>
                    <CardContent>
                      <Text variant="sub-text">Loading orders...</Text>
                    </CardContent>
                  </Card>
                }
              >
                <UserOrdersSection userId={session.id} />
              </Suspense>
            </Container>
          </PageWrapper>
        );
      }}
    </AuthGuard>
  );
}

export default UserOrdersPage;
