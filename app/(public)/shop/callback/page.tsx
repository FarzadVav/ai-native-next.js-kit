import Text from "@/shared/ui/text";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/shared/ui/card";
import Container from "@/shared/ui/container";
import LinkButton from "@/shared/ui/link-button";
import PageWrapper from "@/shared/ui/page-wrapper";
import AuthGuard from "@/features/user/providers/auth-guard";
import LoginButton from "@/features/user/widgets/login-button";
import PaymentCallbackView from "@/features/shop/widgets/payment-callback-view";

type ShopCallbackPageProps = {
  searchParams: Promise<{
    Authority?: string | string[];
    Status?: string | string[];
  }>;
};

async function ShopCallbackContent({
  searchParams,
}: {
  searchParams: ShopCallbackPageProps["searchParams"];
}) {
  const params = await searchParams;
  const authority = typeof params.Authority === "string" ? params.Authority : null;
  const status = typeof params.Status === "string" ? params.Status : null;

  return <PaymentCallbackView authority={authority} status={status} />;
}

function ShopCallbackPage({ searchParams }: ShopCallbackPageProps) {
  return (
    <PageWrapper className="h-auto min-h-[calc(100dvh-5rem)]">
      <Container withPadding withSpacing="y" width="mobile">
        <AuthGuard
          suspenseFallback={
            <Card>
              <CardContent>
                <Text variant="sub-text">Verifying your payment...</Text>
              </CardContent>
            </Card>
          }
          fallback={
            <Card>
              <CardHeader>
                <CardTitle>Sign in required</CardTitle>
                <CardDescription>
                  Sign in with your account to verify this payment and view your order.
                </CardDescription>
              </CardHeader>
              <CardFooter className="gap-space-md">
                <LoginButton>Sign In</LoginButton>
                <LinkButton href="/shop" variant="outline">
                  Back to Shop
                </LinkButton>
              </CardFooter>
            </Card>
          }
        >
          {() => <ShopCallbackContent searchParams={searchParams} />}
        </AuthGuard>
      </Container>
    </PageWrapper>
  );
}

export default ShopCallbackPage;
