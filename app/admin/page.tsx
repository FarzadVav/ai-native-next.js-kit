import { Suspense } from "react";

import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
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

              <div className="gap-space-md grid grid-cols-1 md:grid-cols-2">
                <Suspense
                  fallback={
                    <div className="bg-card rounded-2xl border p-6">
                      <Text variant="sub-text">Loading products summary...</Text>
                    </div>
                  }
                >
                  <AdminProductsSummaryCard />
                </Suspense>

                <Suspense
                  fallback={
                    <div className="bg-card rounded-2xl border p-6">
                      <Text variant="sub-text">Loading orders summary...</Text>
                    </div>
                  }
                >
                  <AdminOrdersSummaryCard />
                </Suspense>

                <Suspense
                  fallback={
                    <div className="bg-card rounded-2xl border p-6">
                      <Text variant="sub-text">Loading users summary...</Text>
                    </div>
                  }
                >
                  <AdminUsersSummaryCard />
                </Suspense>

                <Suspense
                  fallback={
                    <div className="bg-card rounded-2xl border p-6">
                      <Text variant="sub-text">Loading support summary...</Text>
                    </div>
                  }
                >
                  <AdminSupportSummaryCard />
                </Suspense>
              </div>
            </Container>
          </PageWrapper>
        );
      }}
    </AuthGuard>
  );
}

export default AdminPage;
