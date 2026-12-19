import { Suspense } from "react";

import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import Container from "@/shared/ui/container";
import PageWrapper from "@/shared/ui/page-wrapper";
import { createLogger } from "@/services/logging/logging";
import AuthGuard from "@/features/user/providers/auth-guard";
import UserProfileForm from "@/features/user/forms/user-profile-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card";
import UserOrdersSummaryCard from "@/features/shop/widgets/user-orders-summary-card";
import UserSupportSummaryCard from "@/features/support/widgets/user-support-summary-card";

function UserPage() {
  return (
    <AuthGuard redirect="/">
      {(session) => {
        createLogger("user", session).info("User overview page rendered");
        const displayName =
          [session.firstName, session.lastName].filter(Boolean).join(" ").trim() || session.name;

        return (
          <PageWrapper withHeaderHeight>
            <Container withPadding withSpacing="y" width="tablet">
              <Flex direction="col" gap="sm">
                <Text variant="heading" render="h1">
                  سلام، {displayName}
                </Text>
                <Text variant="sub-text">واردشده با شماره {session.phoneNumber}</Text>
              </Flex>

              <Card>
                <CardHeader>
                  <CardTitle>مشخصات حساب کاربری</CardTitle>
                  <CardDescription>
                    می‌توانید نام، نام خانوادگی و کد ملی خود را ویرایش کنید؛ شماره تماس قابل تغییر
                    نیست.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <UserProfileForm
                    key={`${session.firstName ?? ""}-${session.lastName ?? ""}-${session.nationalCode ?? ""}`}
                    currentUserId={session.id}
                    phoneNumber={session.phoneNumber ?? null}
                    initialFirstName={session.firstName ?? null}
                    initialLastName={session.lastName ?? null}
                    initialNationalCode={session.nationalCode ?? null}
                  />
                </CardContent>
              </Card>

              <Suspense
                fallback={
                  <Card>
                    <CardContent>
                      <Text variant="sub-text">در حال بارگذاری خلاصه سفارش‌ها...</Text>
                    </CardContent>
                  </Card>
                }
              >
                <UserOrdersSummaryCard />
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
                <UserSupportSummaryCard />
              </Suspense>
            </Container>
          </PageWrapper>
        );
      }}
    </AuthGuard>
  );
}

export default UserPage;
