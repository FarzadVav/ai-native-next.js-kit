import { PropsWithChildren } from "react";

import Header from "@/shared/view/header/header";

export default function PublicLayout({ children }: PropsWithChildren) {
  return (
    <>
      <Header />
      {children}
    </>
  );
}
