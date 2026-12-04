import { PropsWithChildren } from "react";

import AuthGuard from "@/services/auth/auth-guard";

export default function AdminLayout({ children }: PropsWithChildren) {
  return (
    <AuthGuard forAdmin redirect="/">
      {() => children}
    </AuthGuard>
  );
}
