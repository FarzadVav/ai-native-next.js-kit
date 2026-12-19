import { Suspense } from "react";

import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import Container from "@/shared/ui/container";
import PageWrapper from "@/shared/ui/page-wrapper";
import { Card, CardContent } from "@/shared/ui/card";
import { createLogger } from "@/services/logging/logging";
import AuthGuard from "@/features/user/providers/auth-guard";
import AdminSettingsSection from "@/features/settings/widgets/admin-settings-section";

function AdminSettingsPage() {
  return (
    <AuthGuard redirect="/" allowedRoles={["admin"]}>
      {(session) => {
        createLogger("settings", session).info("Admin settings page rendered");

        return (
          <PageWrapper withHeaderHeight>
            <Container withPadding withSpacing="y" width="tablet">
              <Flex direction="col" gap="sm">
                <Text variant="heading" render="h1">
                  تنظیمات سایت
                </Text>
                <Text variant="sub-text">
                  مدیریت ویژگی‌های ما، سوالات متداول، نظرات برگزیده صفحه اصلی و مدیران
                </Text>
              </Flex>

              <Suspense
                fallback={
                  <Card>
                    <CardContent>
                      <Text variant="sub-text">در حال بارگذاری تنظیمات...</Text>
                    </CardContent>
                  </Card>
                }
              >
                <AdminSettingsSection currentUserId={session.id} />
              </Suspense>
            </Container>
          </PageWrapper>
        );
      }}
    </AuthGuard>
  );
}

export default AdminSettingsPage;
