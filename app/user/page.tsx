import { Suspense } from "react";

import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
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

              <div className="bg-card rounded-2xl border p-6">
                <Flex direction="col" gap="sm">
                  <Text variant="title">Account Details</Text>
                  <Flex className="w-full pt-2" gap="lg" wrap="wrap">
                    <Flex direction="col" gap="sm">
                      <Text variant="sub-text">Name</Text>
                      <Text className="text-sm font-medium">{session.name}</Text>
                    </Flex>
                    <Flex direction="col" gap="sm">
                      <Text variant="sub-text">Phone Number</Text>
                      <Text className="text-sm font-medium">{session.phoneNumber ?? "—"}</Text>
                    </Flex>
                    <Flex direction="col" gap="sm">
                      <Text variant="sub-text">Role</Text>
                      <Text className="text-sm font-medium capitalize">{session.role}</Text>
                    </Flex>
                  </Flex>
                </Flex>
              </div>

              <Suspense
                fallback={
                  <div className="bg-card rounded-2xl border p-6">
                    <Text variant="sub-text">Loading orders summary...</Text>
                  </div>
                }
              >
                <UserOrdersSummaryCard />
              </Suspense>

              <Suspense
                fallback={
                  <div className="bg-card rounded-2xl border p-6">
                    <Text variant="sub-text">Loading support summary...</Text>
                  </div>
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
