import Flex from "@/shared/ui/flex";
import Text from "@/shared/ui/text";
import Container from "@/shared/ui/container";
import LinkButton from "@/shared/ui/link-button";
import AuthGuard from "@/features/user/providers/auth-guard";
import LogoutButton from "@/features/user/widgets/logout-button";
import AdminNav from "./admin-nav";

function AdminHeader() {
  return (
    <header className="py-space-md grid min-h-20 items-center border-b">
      <Container withPadding>
        <Flex alignItems="center" justifyBetween="space-between" wrap="wrap">
          <AdminNav />

          <Flex alignItems="center" gap="sm" wrap="wrap">
            <LinkButton href="/" variant="outline">
              Home
            </LinkButton>
            <LinkButton href="/shop" variant="outline">
              Shop
            </LinkButton>
            <AuthGuard allowedRoles={["admin"]}>
              {(session) => (
                <Flex alignItems="center" gap="sm">
                  <Text variant="sub-text">{session.phoneNumber}</Text>
                  <LogoutButton />
                </Flex>
              )}
            </AuthGuard>
          </Flex>
        </Flex>
      </Container>
    </header>
  );
}

export default AdminHeader;
