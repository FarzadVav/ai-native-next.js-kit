import { Suspense } from "react";
import { headers } from "next/headers";

import { auth } from "@/services/auth/auth";
import LinkButton from "@/shared/ui/link-button";
import LoginButton from "@/features/user/presentation/widget/login-button";
import LogoutButton from "@/features/user/presentation/widget/logout-button";

async function HeaderAuth() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return <LoginButton className="ms-auto" />;
  }

  return (
    <div className="ms-auto flex items-center gap-3">
      <span className="text-muted-foreground text-sm">
        {session.user.phoneNumber ?? session.user.name}
      </span>
      <LogoutButton />
    </div>
  );
}

function Header() {
  return (
    <div className="flex h-20 items-center gap-3 border-b px-6">
      <LinkButton href="/">Home</LinkButton>
      <LinkButton href="/user">Profile</LinkButton>
      <LinkButton href="/admin">Admin</LinkButton>
      <Suspense fallback={<div className="ms-auto h-8 w-16" />}>
        <HeaderAuth />
      </Suspense>
    </div>
  );
}

export default Header;
