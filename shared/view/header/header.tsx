import Flex from "@/shared/ui/flex";
import Text from "@/shared/ui/text";
import Container from "@/shared/ui/container";
import LinkButton from "@/shared/ui/link-button";
import AuthGuard from "@/features/user/providers/auth-guard";
import LoginButton from "@/features/user/widgets/login-button";
import LogoutButton from "@/features/user/widgets/logout-button";

function Header() {
  return (
    <header className="py-space-md grid min-h-20 items-center border-b">
      <Container withPadding>
        <AuthGuard
          suspenseFallback={
            <Flex alignItems="center" justifyBetween="space-between" wrap="wrap">
              <Flex alignItems="center" wrap="wrap">
                <LinkButton href="/">Home</LinkButton>
                <LinkButton href="/shop">Shop</LinkButton>
              </Flex>
            </Flex>
          }
          fallback={
            <Flex alignItems="center" justifyBetween="space-between" wrap="wrap">
              <Flex alignItems="center" wrap="wrap">
                <LinkButton href="/">Home</LinkButton>
                <LinkButton href="/shop">Shop</LinkButton>
              </Flex>
              <LoginButton />
            </Flex>
          }
        >
          {(session) => (
            <Flex alignItems="center" justifyBetween="space-between" wrap="wrap">
              <Flex alignItems="center" wrap="wrap">
                <LinkButton href="/">Home</LinkButton>
                <LinkButton href="/shop">Shop</LinkButton>
                <LinkButton href="/user">Profile</LinkButton>
                {session.role === "admin" ? <LinkButton href="/admin">Admin</LinkButton> : null}
              </Flex>
              <Flex alignItems="center">
                <Text>{session.phoneNumber}</Text>
                <LogoutButton />
              </Flex>
            </Flex>
          )}
        </AuthGuard>
      </Container>
    </header>
  );
}

export default Header;
