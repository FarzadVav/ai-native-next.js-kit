import { Suspense } from "react";

import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import Grid from "@/shared/ui/grid";
import Container from "@/shared/ui/container";
import LinkButton from "@/shared/ui/link-button";
import { Separator } from "@/shared/ui/separator";
import PageWrapper from "@/shared/ui/page-wrapper";
import AuthGuard from "@/features/user/providers/auth-guard";
import { createLogger } from "@/services/logging/logging";
import { Card, CardContent, CardFooter, CardHeader } from "@/shared/ui/card";
import AdminUsersSummaryCard from "@/features/admin/widgets/admin-users-summary-card";
import AdminOrdersSummaryCard from "@/features/shop/widgets/admin-orders-summary-card";
import AdminSupportSummaryCard from "@/features/support/widgets/admin-support-summary-card";
import AdminReviewsSummaryCard from "@/features/reviews/widgets/admin-reviews-summary-card";
import AdminArticlesSummaryCard from "@/features/articles/widgets/admin-articles-summary-card";

function AdminPage() {
  return (
    <AuthGuard redirect="/" allowedRoles={["admin"]}>
      {(session) => {
        createLogger("admin", session).info("Admin overview page rendered");

        return (
          <PageWrapper withHeaderHeight>
            <Container withPadding withSpacing="y" width="tablet">
              <Flex direction="col" gap="sm">
                <Text variant="heading" render="h1">
                  داشبورد مدیریت
                </Text>
                <Text variant="sub-text">واردشده با شماره {session.phoneNumber}</Text>
              </Flex>

              <Grid cols={{ base: 1, md: 2 }}>
                <Suspense
                  fallback={
                    <Card>
                      <CardContent>
                        <Text variant="sub-text">در حال بارگذاری خلاصه سفارش‌ها...</Text>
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
                        <Text variant="sub-text">در حال بارگذاری خلاصه کاربران...</Text>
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
                        <Text variant="sub-text">در حال بارگذاری خلاصه پشتیبانی...</Text>
                      </CardContent>
                    </Card>
                  }
                >
                  <AdminSupportSummaryCard />
                </Suspense>

                <Suspense
                  fallback={
                    <Card>
                      <CardContent>
                        <Text variant="sub-text">در حال بارگذاری خلاصه نظرات...</Text>
                      </CardContent>
                    </Card>
                  }
                >
                  <AdminReviewsSummaryCard />
                </Suspense>

                <Suspense
                  fallback={
                    <Card>
                      <CardContent>
                        <Text variant="sub-text">در حال بارگذاری خلاصه مقالات...</Text>
                      </CardContent>
                    </Card>
                  }
                >
                  <AdminArticlesSummaryCard />
                </Suspense>

                <Card className="justify-between">
                  <CardHeader>
                    <Flex direction="col" gap="sm">
                      <Text variant="sub-text">تنظیمات سایت</Text>
                      <Text variant="heading" render="h2">
                        مدیریت محتوا
                      </Text>
                      <Text variant="sub-text">پیکربندی بخش‌های صفحه اصلی و دسترسی‌های مدیران</Text>
                    </Flex>
                  </CardHeader>

                  <Separator />

                  <CardContent>
                    <Flex direction="col" gap="sm" alignItems="stretch">
                      <Text variant="sub-text">• ویژگی‌های ما و کارت‌های مزیت</Text>
                      <Text variant="sub-text">• سوالات متداول (FAQ)</Text>
                      <Text variant="sub-text">• نظرات برگزیده صفحه اصلی</Text>
                      <Text variant="sub-text">• حساب‌های مدیران سایت</Text>
                    </Flex>
                  </CardContent>

                  <CardFooter className="gap-space-md flex-wrap justify-between">
                    <LinkButton href="/admin/settings" variant="outline">
                      ورود به تنظیمات
                    </LinkButton>
                  </CardFooter>
                </Card>
              </Grid>
            </Container>
          </PageWrapper>
        );
      }}
    </AuthGuard>
  );
}

export default AdminPage;
