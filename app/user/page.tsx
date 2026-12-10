import { Suspense } from "react";

import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import Container from "@/shared/ui/container";
import PageWrapper from "@/shared/ui/page-wrapper";
import AuthGuard from "@/features/user/providers/auth-guard";
import { createLogger } from "@/services/logging/logging";
import UserOrdersSummaryCard from "@/features/shop/widgets/user-orders-summary-card";
import UserSupportSummaryCard from "@/features/support/widgets/user-support-summary-card";

function UserPage() {
  return (
    <AuthGuard redirect="/">
      {(session) => {
        createLogger("user", session).info("User overview page rendered");

        return (
          <PageWrapper className="h-auto">
            <Container withPadding withSpacing="y" width="tablet">
              <Flex direction="col" gap="sm">
                <Text variant="heading" render="h1">
                  Hello, {session.name}
                </Text>
                <Text variant="sub-text">Signed in as {session.phoneNumber}</Text>
              </Flex>

              <Card>
                <CardHeader>
                  <CardTitle>Account Details</CardTitle>
                </CardHeader>
                <CardContent>
                  <Flex className="w-full" gap="lg" wrap="wrap">
                    <Flex direction="col" gap="sm">
                      <Text variant="sub-text">Name</Text>
                      <Text>{session.name}</Text>
                    </Flex>
                    <Flex direction="col" gap="sm">
                      <Text variant="sub-text">Phone Number</Text>
                      <Text>{session.phoneNumber ?? "—"}</Text>
                    </Flex>
                    <Flex direction="col" gap="sm">
                      <Text variant="sub-text">Role</Text>
                      <Text>
                        {session.role
                          ? session.role.charAt(0).toUpperCase() + session.role.slice(1)
                          : "—"}
                      </Text>
                    </Flex>
                  </Flex>
                </CardContent>
              </Card>

              <Suspense
                fallback={
                  <Card>
                    <CardContent>
                      <Text variant="sub-text">Loading orders summary...</Text>
                    </CardContent>
                  </Card>
                }
              >
                <UserOrdersSummaryCard />
              </Suspense>

              <Suspense
                fallback={
                  <Card>
                    <CardContent>
                      <Text variant="sub-text">Loading support summary...</Text>
                    </CardContent>
                  </Card>
                }
              >
                <UserSupportSummaryCard />
              </Suspense>
            </Container>
          </PageWrapper>
        );
      }}
    </AuthGuard>
  );
}

export default UserPage;
