import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import Container from "@/shared/ui/container";
import LinkButton from "@/shared/ui/link-button";
import PageWrapper from "@/shared/ui/page-wrapper";
import AuthGuard from "@/services/auth/auth-guard";
import LogoutButton from "@/features/user/presentation/widget/logout-button";

function UserPage() {
  return (
    <AuthGuard redirect="/">
      {(session) => (
        <PageWrapper>
          <Container withPadding withSpacing="y" width={"mobile"}>
            <Flex direction="col">
              <Text variant="heading" render="h1">
                Hello Dear User
              </Text>
              <Text>Signed in as {session.user.phoneNumber}</Text>
            </Flex>
            <Flex alignItems="center">
              <LinkButton href="/" variant="outline">
                Home
              </LinkButton>
              <LogoutButton />
            </Flex>
          </Container>
        </PageWrapper>
      )}
    </AuthGuard>
  );
}

export default UserPage;
