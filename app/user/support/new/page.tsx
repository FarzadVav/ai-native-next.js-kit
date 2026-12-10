import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import { Card, CardContent } from "@/shared/ui/card";
import Container from "@/shared/ui/container";
import PageWrapper from "@/shared/ui/page-wrapper";
import AuthGuard from "@/features/user/providers/auth-guard";
import { createLogger } from "@/services/logging/logging";
import SupportTicketForm from "@/features/support/forms/support-ticket-form";

function UserNewSupportTicketPage() {
  return (
    <AuthGuard redirect="/">
      {(session) => {
        createLogger("support", session).info("User new support ticket page rendered");

        return (
          <PageWrapper className="h-auto min-h-dvh">
            <Container withPadding withSpacing="y" width="mobile">
              <Flex direction="col" gap="lg" className="w-full">
                <Flex direction="col" gap="sm">
                  <Text variant="heading" render="h1">
                    New Support Ticket
                  </Text>
                  <Text variant="sub-text">Send your question or issue to our support team</Text>
                </Flex>

                <Card className="w-full">
                  <CardContent>
                    <SupportTicketForm currentUserId={session.id} />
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
