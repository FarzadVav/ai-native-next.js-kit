import { Suspense } from "react";

import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import Container from "@/shared/ui/container";
import PageWrapper from "@/shared/ui/page-wrapper";
import AuthGuard from "@/features/user/providers/auth-guard";
import { createLogger } from "@/services/logging/logging";
import UserSupportSection from "@/features/support/widgets/user-support-section";

function UserSupportPage() {
  return (
    <AuthGuard redirect="/">
      {(session) => {
        createLogger("support", session).info("User support page rendered");

        return (
          <PageWrapper className="h-auto">
            <Container withPadding withSpacing="y" width="tablet">
              <Flex direction="col" gap="sm">
                <Text variant="heading" render="h1">
                  Support
                </Text>
                <Text variant="sub-text">
                  Submit a support ticket and view answers from our team
                </Text>
              </Flex>

              <Suspense
                fallback={
                  <div className="bg-card rounded-2xl border p-6">
                    <Text variant="sub-text">Loading support tickets...</Text>
                  </div>
                }
              >
                <UserSupportSection />
              </Suspense>
            </Container>
          </PageWrapper>
        );
      }}
    </AuthGuard>
  );
}

export default UserSupportPage;
