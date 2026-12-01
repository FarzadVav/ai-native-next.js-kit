import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/services/auth/auth";
import LinkButton from "@/shared/ui/link-button";
import LogoutButton from "@/features/user/presentation/widget/logout-button";

async function AdminContent() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/");
  }

  return (
    <div className="p-6">
      <h1 className="font-heading text-3xl">Hello Dear Admin</h1>
      <p className="text-muted-foreground mt-2 text-sm">
        Signed in as {session.user.phoneNumber ?? session.user.name}
      </p>
      <div className="mt-6 flex items-center gap-3">
        <LinkButton href="/" variant="outline">
          Home
        </LinkButton>
        <LogoutButton />
      </div>
    </div>
  );
}

function AdminPage() {
  return (
    <Suspense fallback={<div className="p-6">Loading...</div>}>
      <AdminContent />
    </Suspense>
  );
}

export default AdminPage;
