import type { PropsWithChildren } from "react";
import { ShieldIcon, SparklesIcon } from "lucide-react";

import Flex from "@/shared/ui/flex";
import Text from "@/shared/ui/text";
import Container from "@/shared/ui/container";
import { Badge } from "@/shared/ui/badge";
import LinkButton from "@/shared/ui/link-button";
import AuthGuard from "@/features/user/providers/auth-guard";
import LogoutButton from "@/features/user/widgets/logout-button";
import UserSidebarShell from "./user-sidebar-shell";

function UserHeader({ children }: PropsWithChildren) {
  const sidebarFooter = (
    <AuthGuard>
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
                {session.role === "admin" ? <Badge variant="secondary">مدیر</Badge> : null}
              </Flex>
            </Container>

            {session.role === "admin" ? (
              <LinkButton href="/admin" variant="secondary" size="sm">
                <ShieldIcon className="size-4" aria-hidden="true" />
                ورود به پنل مدیریت
              </LinkButton>
            ) : null}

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
      <AuthGuard>
        {(session) =>
          session.role === "admin" ? (
            <LinkButton href="/admin" variant="ghost" size="sm">
              <ShieldIcon className="size-4" aria-hidden="true" />
              مدیریت
            </LinkButton>
          ) : null
        }
      </AuthGuard>
      <LinkButton href="/#buy-stars" size="sm">
        <SparklesIcon className="size-4" aria-hidden="true" />
        خرید استارز
      </LinkButton>
    </>
  );

  return (
    <UserSidebarShell sidebarFooter={sidebarFooter} topbarActions={topbarActions}>
      {children}
    </UserSidebarShell>
  );
}

export default UserHeader;
