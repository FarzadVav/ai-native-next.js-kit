import UserNav from "./user-nav";
import Flex from "@/shared/ui/flex";
import Container from "@/shared/ui/container";
import LinkButton from "@/shared/ui/link-button";
import AuthGuard from "@/features/user/providers/auth-guard";
import LogoutButton from "@/features/user/widgets/logout-button";

function UserHeader() {
  return (
    <header className="py-space-md grid min-h-20 items-center border-b">
      <Container withPadding>
        <Flex alignItems="center" justifyBetween="space-between" wrap="wrap">
          <UserNav />

          <AuthGuard>
            {(session) => (
              <Flex alignItems="center" gap="sm">
                {session.role === "admin" ? (
                  <LinkButton href="/admin" variant="outline">
                    Admin
                  </LinkButton>
                ) : null}
                <LogoutButton />
              </Flex>
            )}
          </AuthGuard>
        </Flex>
      </Container>
    </header>
  );
}

export default UserHeader;
