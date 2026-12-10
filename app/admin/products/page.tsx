import { Suspense } from "react";

import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import { Card, CardContent } from "@/shared/ui/card";
import Container from "@/shared/ui/container";
import PageWrapper from "@/shared/ui/page-wrapper";
import AuthGuard from "@/features/user/providers/auth-guard";
import { createLogger } from "@/services/logging/logging";
import AdminProductsSection from "@/features/shop/widgets/admin-products-section";

function AdminProductsPage() {
  return (
    <AuthGuard redirect="/" allowedRoles={["admin"]}>
      {(session) => {
        createLogger("shop", session).info("Admin products page rendered");

        return (
          <PageWrapper className="h-auto">
            <Container withPadding withSpacing="y" width="tablet">
              <Flex direction="col" gap="sm">
                <Text variant="heading" render="h1">
                  Products Management
                </Text>
                <Text variant="sub-text">Manage catalog items, pricing, and availability</Text>
              </Flex>

              <Suspense
                fallback={
                  <Card>
                    <CardContent>
                      <Text variant="sub-text">Loading products...</Text>
                    </CardContent>
                  </Card>
                }
              >
                <AdminProductsSection currentUserId={session.id} />
              </Suspense>
            </Container>
          </PageWrapper>
        );
      }}
    </AuthGuard>
  );
}

export default AdminProductsPage;
