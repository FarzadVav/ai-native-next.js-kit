import { Suspense } from "react";

import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import { Card, CardContent } from "@/shared/ui/card";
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
          <PageWrapper withHeaderHeight>
            <Container withPadding withSpacing="y" width="tablet">
              <Flex direction="col" gap="sm">
                <Text variant="heading" render="h1">
                  مدیریت مشتریان و کاربران
                </Text>
                <Text variant="sub-text">
                  مشاهده، ایجاد، ویرایش اطلاعات، مسدودسازی مشتری و مدیریت نقش کاربران
                </Text>
              </Flex>

              <Suspense
                fallback={
                  <Card>
                    <CardContent>
                      <Text variant="sub-text">در حال بارگذاری کاربران...</Text>
                    </CardContent>
                  </Card>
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
