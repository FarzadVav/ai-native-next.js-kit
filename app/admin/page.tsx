import { Suspense } from "react";

import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import Grid from "@/shared/ui/grid";
import { Card, CardContent } from "@/shared/ui/card";
import Container from "@/shared/ui/container";
import PageWrapper from "@/shared/ui/page-wrapper";
import AuthGuard from "@/features/user/providers/auth-guard";
import { createLogger } from "@/services/logging/logging";
import AdminUsersSummaryCard from "@/features/admin/widgets/admin-users-summary-card";
import AdminProductsSummaryCard from "@/features/shop/widgets/admin-products-summary-card";
import AdminOrdersSummaryCard from "@/features/shop/widgets/admin-orders-summary-card";
import AdminSupportSummaryCard from "@/features/support/widgets/admin-support-summary-card";

function AdminPage() {
  return (
    <AuthGuard redirect="/" allowedRoles={["admin"]}>
      {(session) => {
        createLogger("admin", session).info("Admin overview page rendered");

        return (
          <PageWrapper className="h-auto">
            <Container withPadding withSpacing="y" width="tablet">
              <Flex direction="col" gap="sm">
                <Text variant="heading" render="h1">
                  Admin Overview
                </Text>
                <Text variant="sub-text">Signed in as {session.phoneNumber}</Text>
              </Flex>

              <Grid cols={{ base: 1, md: 2 }}>
                <Suspense
                  fallback={
                    <Card>
                      <CardContent>
                        <Text variant="sub-text">Loading products summary...</Text>
                      </CardContent>
                    </Card>
                  }
                >
                  <AdminProductsSummaryCard />
                </Suspense>

                <Suspense
                  fallback={
                    <Card>
                      <CardContent>
                        <Text variant="sub-text">Loading orders summary...</Text>
                      </CardContent>
                    </Card>
                  }
                >
                  <AdminOrdersSummaryCard />
                </Suspense>

                <Suspense
                  fallback={
                    <Card>
                      <CardContent>
                        <Text variant="sub-text">Loading users summary...</Text>
                      </CardContent>
                    </Card>
                  }
                >
                  <AdminUsersSummaryCard />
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
                  <AdminSupportSummaryCard />
                </Suspense>
              </Grid>
            </Container>
          </PageWrapper>
        );
      }}
    </AuthGuard>
  );
}

export default AdminPage;
