import { PropsWithChildren } from "react";

import UserHeader from "@/features/user/widgets/user-header";

export default function UserLayout({ children }: PropsWithChildren) {
  return (
    <>
      <UserHeader />
      {children}
    </>
  );
}
