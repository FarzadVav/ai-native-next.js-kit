"use client";

import { usePathname } from "next/navigation";

import Flex from "@/shared/ui/flex";
import LinkButton from "@/shared/ui/link-button";

const USER_NAV_ITEMS = [
  { href: "/", label: "Home", exact: true },
  { href: "/user", label: "Overview", exact: true },
  { href: "/user/orders", label: "My Orders", exact: false },
  { href: "/user/support", label: "Support", exact: false },
] as const;

function UserNav() {
  const pathname = usePathname();

  return (
    <Flex alignItems="center" gap="sm" wrap="wrap">
      {USER_NAV_ITEMS.map((item) => {
        const isActive = item.exact
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <LinkButton key={item.href} href={item.href} variant={isActive ? "default" : "ghost"}>
            {item.label}
          </LinkButton>
        );
      })}
    </Flex>
  );
}

export default UserNav;
