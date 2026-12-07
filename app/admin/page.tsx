import { Suspense } from "react";

import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import Container from "@/shared/ui/container";
import LinkButton from "@/shared/ui/link-button";
import PageWrapper from "@/shared/ui/page-wrapper";
import AuthGuard from "@/features/user/providers/auth-guard";
import { createLogger } from "@/services/logging/logging";
import LogoutButton from "@/features/user/widgets/logout-button";
import UsersSection from "@/features/admin/widgets/users-section";
import AdminProductsSection from "@/features/shop/widgets/admin-products-section";
import AdminOrdersSection from "@/features/shop/widgets/admin-orders-section";

function AdminPage() {
  return (
    <AuthGuard redirect="/" allowedRoles={["admin"]}>
      {(session) => {
        createLogger("admin", session).info("Admin page rendered");

        return (
          <PageWrapper className="h-auto min-h-dvh">
            <Container withPadding withSpacing="y" width="tablet">
              <Flex
                className="w-full"
                alignItems="center"
                justifyBetween="space-between"
                wrap="wrap"
              >
                <Flex direction="col" gap="sm">
                  <Text variant="heading" render="h1">
                    Hello Dear Admin
                  </Text>
                  <Text variant="sub-text">Signed in as {session.phoneNumber}</Text>
                </Flex>

                <Flex alignItems="center">
                  <LinkButton href="/" variant="outline">
                    Home
                  </LinkButton>
                  <LinkButton href="/shop" variant="outline">
                    Shop
                  </LinkButton>
                  <LogoutButton />
                </Flex>
              </Flex>

              <Suspense
                fallback={
                  <div className="bg-card rounded-2xl border p-6">
                    <Text variant="sub-text">Loading products...</Text>
                  </div>
                }
              >
                <AdminProductsSection currentUserId={session.id} />
              </Suspense>

              <Suspense
                fallback={
                  <div className="bg-card rounded-2xl border p-6">
                    <Text variant="sub-text">Loading orders...</Text>
                  </div>
                }
              >
                <AdminOrdersSection currentUserId={session.id} />
              </Suspense>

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

export default AdminPage;
