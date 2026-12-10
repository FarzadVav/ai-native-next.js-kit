import { Suspense } from "react";

import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import { Card, CardContent } from "@/shared/ui/card";
import Container from "@/shared/ui/container";
import PageWrapper from "@/shared/ui/page-wrapper";
import AuthGuard from "@/features/user/providers/auth-guard";
import { createLogger } from "@/services/logging/logging";
import AdminSupportSection from "@/features/support/widgets/admin-support-section";

function AdminSupportPage() {
  return (
    <AuthGuard redirect="/" allowedRoles={["admin"]}>
      {(session) => {
        createLogger("support", session).info("Admin support page rendered");

        return (
          <PageWrapper className="h-auto">
            <Container withPadding withSpacing="y" width="tablet">
              <Flex direction="col" gap="sm">
                <Text variant="heading" render="h1">
                  Support Tickets
                </Text>
                <Text variant="sub-text">Review user support tickets and send answers</Text>
              </Flex>

              <Suspense
                fallback={
                  <Card>
                    <CardContent>
                      <Text variant="sub-text">Loading support tickets...</Text>
                    </CardContent>
                  </Card>
                }
              >
                <AdminSupportSection currentUserId={session.id} />
              </Suspense>
            </Container>
          </PageWrapper>
        );
      }}
    </AuthGuard>
  );
}

export default AdminSupportPage;
