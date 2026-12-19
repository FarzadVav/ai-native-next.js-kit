import { ReactNode, Suspense } from "react";
import { redirect as nextRedirect } from "next/navigation";

import { UserDTO } from "@/features/user/user.types";
import { createLogger } from "@/services/logging/logging";
import { getSession } from "../functions/user.session.function";

type AuthGuardProps = {
  redirect?: string;
  fallback?: ReactNode;
  suspenseFallback?: ReactNode;
  allowedRoles?: UserDTO["role"][];
  children: (session: UserDTO) => ReactNode;
};

async function AuthGuardContent({
  children,
  fallback,
  redirect,
  allowedRoles,
}: Omit<AuthGuardProps, "suspenseFallback">) {
  const session = await getSession();

  const handleFailedSession = () => {
    if (redirect) {
      return nextRedirect(redirect);
    }

    if (fallback) {
      return fallback;
    }

    return null;
  };

  if (session.success && session.data) {
    const authLog = createLogger("auth", session.data);
    if (session.data.isBlocked) {
      authLog.warn("AuthGuard blocked suspended user");
      return handleFailedSession();
    }

    const roleCondition = allowedRoles && !allowedRoles.includes(session.data.role);

    if (roleCondition) {
      authLog.warn("AuthGuard blocked unauthorized role", { allowedRoles });
      return handleFailedSession();
    }

    authLog.debug("AuthGuard authorized access");
    return children(session.data);
  }

  createLogger("auth", "anonymous").warn("AuthGuard blocked unauthenticated access", {
    redirect,
    hasFallback: Boolean(fallback),
  });
  return handleFailedSession();
}

function AuthGuard({ suspenseFallback, ...p }: AuthGuardProps) {
  return (
    <Suspense fallback={suspenseFallback}>
      <AuthGuardContent {...p} />
    </Suspense>
  );
}

export default AuthGuard;
