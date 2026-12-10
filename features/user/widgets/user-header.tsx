import Flex from "@/shared/ui/flex";
import Text from "@/shared/ui/text";
import Container from "@/shared/ui/container";
import LinkButton from "@/shared/ui/link-button";
import AuthGuard from "@/features/user/providers/auth-guard";
import LogoutButton from "@/features/user/widgets/logout-button";
import UserNav from "./user-nav";

function UserHeader() {
  return (
    <Container className="min-h-20 border-b py-3" withPadding>
      <Flex
        className="h-full w-full"
        alignItems="center"
        justifyBetween="space-between"
        wrap="wrap"
      >
        <UserNav />

        <Flex alignItems="center" gap="sm" wrap="wrap">
          <LinkButton href="/" variant="outline">
            Home
          </LinkButton>
          <LinkButton href="/shop" variant="outline">
            Shop
          </LinkButton>
          <AuthGuard>
            {(session) => (
              <Flex alignItems="center" gap="sm">
                {session.role === "admin" ? (
                  <LinkButton href="/admin" variant="outline">
                    Admin
                  </LinkButton>
                ) : null}
                <div className="hidden sm:block">
                  <Text variant="sub-text">{session.phoneNumber}</Text>
                </div>
                <LogoutButton />
              </Flex>
            )}
          </AuthGuard>
        </Flex>
      </Flex>
    </Container>
  );
}

export default UserHeader;
