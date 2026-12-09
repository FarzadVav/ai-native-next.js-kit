import { Suspense } from "react";

import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import Container from "@/shared/ui/container";
import PageWrapper from "@/shared/ui/page-wrapper";
import AuthGuard from "@/features/user/providers/auth-guard";
import { createLogger } from "@/services/logging/logging";
import UsersSection from "@/features/admin/widgets/users-section";

function AdminUsersPage() {
  return (
    <AuthGuard redirect="/" allowedRoles={["admin"]}>
      {(session) => {
        createLogger("admin", session).info("Admin users page rendered");

        return (
          <PageWrapper className="h-auto">
            <Container withPadding withSpacing="y" width="tablet">
              <Flex direction="col" gap="sm">
                <Text variant="heading" render="h1">
                  Users Management
                </Text>
                <Text variant="sub-text">View, create, update, and manage user roles</Text>
              </Flex>

              <Suspense
                fallback={
                  <div className="bg-card rounded-2xl border p-6">
                    <Text variant="sub-text">Loading users...</Text>
                  </div>
                }
              >
                <UsersSection currentUserId={session.id} />
              </Suspense>
            </Container>
          </PageWrapper>
        );
      }}
    </AuthGuard>
  );
}

export default AdminUsersPage;
