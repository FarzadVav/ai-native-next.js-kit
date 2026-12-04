import { ReactNode } from "react";
import { redirect as nextRedirect } from "next/navigation";

import { Session } from "./auth";
import { getSession } from "./utils";

type AuthGuardProps = {
  redirect?: string;
  forAdmin?: boolean;
  fallback?: ReactNode;
  children: (session: Session) => ReactNode;
};

async function AuthGuard({ children, fallback, redirect, forAdmin }: AuthGuardProps) {
  const session = await getSession();

  const isAdmin = session?.user?.role === "admin";

  if (!session || (forAdmin && !isAdmin)) {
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

export default AuthGuard;
