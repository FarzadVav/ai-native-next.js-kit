import { PropsWithChildren } from "react";

import AuthGuard from "@/services/auth/auth-guard";

export default function UserLayout({ children }: PropsWithChildren) {
  return <AuthGuard redirect="/">{() => children}</AuthGuard>;
}
