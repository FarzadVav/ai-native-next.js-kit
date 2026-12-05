import { ReactNode, Suspense } from "react";
import { redirect as nextRedirect } from "next/navigation";

import { UserDTO } from "@/features/user/user.types";
import { getSession } from "../../features/user/functions/user.session.function";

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
    const roleCondition = allowedRoles && !allowedRoles.includes(session.data.role);

    if (roleCondition) {
      handleFailedSession();
    }

    return children(session.data);
  }

  handleFailedSession();
}

function AuthGuard({ suspenseFallback, ...p }: AuthGuardProps) {
  return (
    <Suspense fallback={suspenseFallback}>
      <AuthGuardContent {...p} />
    </Suspense>
  );
}

export default AuthGuard;
