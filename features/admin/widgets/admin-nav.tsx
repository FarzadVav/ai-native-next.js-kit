"use client";

import { usePathname } from "next/navigation";

import Flex from "@/shared/ui/flex";
import LinkButton from "@/shared/ui/link-button";

const ADMIN_NAV_ITEMS = [
  { href: "/admin", label: "نمای کلی", exact: true },
  { href: "/admin/users", label: "مشتریان و کاربران", exact: false },
  { href: "/admin/orders", label: "سفارش‌ها", exact: false },
  { href: "/admin/support", label: "پشتیبانی", exact: false },
  { href: "/admin/reviews", label: "نظرات", exact: false },
  { href: "/admin/articles", label: "مقالات", exact: false },
  { href: "/admin/settings", label: "تنظیمات", exact: false },
] as const;

function AdminNav() {
  const pathname = usePathname();

  return (
    <Flex alignItems="center" gap="sm" wrap="wrap">
      {ADMIN_NAV_ITEMS.map((item) => {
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

export default AdminNav;
