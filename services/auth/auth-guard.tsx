import { ReactNode, Suspense } from "react";
import { redirect as nextRedirect } from "next/navigation";

import { Session } from "./auth";
import { getSession } from "./utils";

type AuthGuardProps = {
  redirect?: string;
  fallback?: ReactNode;
  suspenseFallback?: ReactNode;
  allowedRoles?: Session["user"]["role"][];
  children: (session: Session) => ReactNode;
};

async function AuthGuardContent({
  children,
  fallback,
  redirect,
  allowedRoles,
}: Omit<AuthGuardProps, "suspenseFallback">) {
  const session = await getSession();

  const roleCondition = allowedRoles && !allowedRoles.includes(session?.user.role);

  if (!session || roleCondition) {
    if (redirect) {
      return nextRedirect(redirect);
    }

    if (fallback) {
      return fallback;
    }

    return null;
  }

  return children(session);
}

function AuthGuard({ suspenseFallback, ...p }: AuthGuardProps) {
  return (
    <Suspense fallback={suspenseFallback}>
      <AuthGuardContent {...p} />
    </Suspense>
  );
}

export default AuthGuard;
