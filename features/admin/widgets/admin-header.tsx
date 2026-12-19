import type { PropsWithChildren } from "react";
import { ExternalLinkIcon, UserIcon } from "lucide-react";

import Flex from "@/shared/ui/flex";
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
            <div className="bg-background/60 border-border rounded-lg border p-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <div className="bg-primary/15 border-primary/30 text-primary flex size-9 shrink-0 items-center justify-center rounded-full border text-sm font-bold">
                    {displayName.charAt(0)}
                  </div>
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate text-sm font-medium">{displayName}</span>
                    <span className="text-muted-foreground truncate text-xs" dir="ltr">
                      {session.phoneNumber ?? "—"}
                    </span>
                  </div>
                </div>
                <Badge variant="secondary">مدیر</Badge>
              </div>
            </div>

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
