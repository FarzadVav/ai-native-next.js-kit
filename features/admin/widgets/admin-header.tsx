import type { PropsWithChildren } from "react";
import { ExternalLinkIcon, UserIcon } from "lucide-react";

import Flex from "@/shared/ui/flex";
import Text from "@/shared/ui/text";
import Container from "@/shared/ui/container";
import { Badge } from "@/shared/ui/badge";
import LinkButton from "@/shared/ui/link-button";
import AuthGuard from "@/features/user/providers/auth-guard";
import LogoutButton from "@/features/user/widgets/logout-button";
import AdminSidebarShell from "./admin-sidebar-shell";

function AdminHeader({ children }: PropsWithChildren) {
  const sidebarFooter = (
    <AuthGuard allowedRoles={["admin"]}>
      {(session) => {
        const displayName =
          [session.firstName, session.lastName].filter(Boolean).join(" ").trim() || session.name;

        return (
          <Flex direction="col" gap="sm" alignItems="stretch">
            <Container className="bg-background/60 border-border rounded-lg border p-3">
              <Flex alignItems="center" justifyBetween="space-between" gap="none" className="gap-2">
                <Flex alignItems="center" gap="none" className="min-w-0 gap-2">
                  <Flex
                    alignItems="center"
                    justifyBetween="center"
                    gap="none"
                    className="bg-primary/15 border-primary/30 text-primary size-9 shrink-0 rounded-full border text-sm font-bold"
                  >
                    {displayName.charAt(0)}
                  </Flex>
                  <Flex direction="col" gap="none" alignItems="stretch" className="min-w-0">
                    <Text inline className="truncate text-sm font-medium">
                      {displayName}
                    </Text>
                    <Text variant="sub-text" inline className="truncate" dir="ltr">
                      {session.phoneNumber ?? "—"}
                    </Text>
                  </Flex>
                </Flex>
                <Badge variant="secondary">مدیر</Badge>
              </Flex>
            </Container>

            <LogoutButton variant="outline" size="sm" className="w-full">
              خروج از حساب
            </LogoutButton>
          </Flex>
        );
      }}
    </AuthGuard>
  );

  const topbarActions = (
    <>
      <LinkButton href="/user" variant="ghost" size="sm">
        <UserIcon className="size-4" aria-hidden="true" />
        پروفایل کاربری
      </LinkButton>
      <LinkButton href="/" variant="outline" size="sm">
        <ExternalLinkIcon className="size-4" aria-hidden="true" />
        مشاهده سایت
      </LinkButton>
    </>
  );

  return (
    <AdminSidebarShell sidebarFooter={sidebarFooter} topbarActions={topbarActions}>
      {children}
    </AdminSidebarShell>
  );
}

export default AdminHeader;
