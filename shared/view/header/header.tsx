import Flex from "@/shared/ui/flex";
import Text from "@/shared/ui/text";
import Container from "@/shared/ui/container";
import LinkButton from "@/shared/ui/link-button";
import AuthGuard from "@/services/auth/auth-guard";
import LoginButton from "@/features/user/presentation/widget/login-button";
import LogoutButton from "@/features/user/presentation/widget/logout-button";

function Header() {
  return (
    <Container className="h-20 border-b" withPadding>
      <Flex className="h-full" alignItems="center">
        <LinkButton href="/">Home</LinkButton>
        <LinkButton href="/user">Profile</LinkButton>
        <LinkButton href="/admin">Admin</LinkButton>
        <AuthGuard fallback={<LoginButton className="ms-auto" />}>
          {(session) => (
            <Flex className="ms-auto" alignItems="center">
              <Text>{session.user.phoneNumber ?? session.user.name}</Text>
              <LogoutButton />
            </Flex>
          )}
        </AuthGuard>
      </Flex>
    </Container>
  );
}

export default Header;
