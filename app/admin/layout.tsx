import { PropsWithChildren } from "react";

import AdminHeader from "@/features/admin/widgets/admin-header";

export default function AdminLayout({ children }: PropsWithChildren) {
  return (
    <>
      <AdminHeader />
      {children}
    </>
  );
}
