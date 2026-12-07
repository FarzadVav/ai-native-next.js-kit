import Flex from "@/shared/ui/flex";
import Text from "@/shared/ui/text";
import Container from "@/shared/ui/container";
import LinkButton from "@/shared/ui/link-button";
import AuthGuard from "@/features/user/providers/auth-guard";
import LoginButton from "@/features/user/widgets/login-button";
import LogoutButton from "@/features/user/widgets/logout-button";

function Header() {
  return (
    <Container className="h-20 border-b" withPadding>
      <Flex className="h-full" alignItems="center">
        <LinkButton href="/">Home</LinkButton>
        <LinkButton href="/shop">Shop</LinkButton>
        <AuthGuard fallback={<LoginButton className="ms-auto" />}>
          {(session) => (
            <>
              <LinkButton href="/user">Profile</LinkButton>
              {session.role === "admin" ? <LinkButton href="/admin">Admin</LinkButton> : null}
              <Flex className="ms-auto" alignItems="center">
                <Text>{session.phoneNumber}</Text>
                <LogoutButton />
              </Flex>
            </>
          )}
        </AuthGuard>
      </Flex>
    </Container>
  );
}

export default Header;
