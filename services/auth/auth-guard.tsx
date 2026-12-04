import { ReactNode } from "react";

import { Session } from "./auth";
import { getSession } from "./utils";

type AuthGuardProps = {
  fallback?: ReactNode;
  children: (session: Session) => ReactNode;
};

async function AuthGuard({ children, fallback }: AuthGuardProps) {
  const session = await getSession();

  if (!session) {
    return fallback;
  }

  return children(session);
}

export default AuthGuard;
