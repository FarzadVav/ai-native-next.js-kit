"use client";

import type { ReactNode } from "react";
import {
  BookOpenIcon,
  CreditCardIcon,
  HomeIcon,
  MessageSquareIcon,
  ShoppingBagIcon,
  SparklesIcon,
  UserIcon,
} from "lucide-react";

import DashboardShell, {
  type DashboardNavGroup,
} from "@/shared/view/dashboard-shell/dashboard-shell";

const USER_NAV_GROUPS: DashboardNavGroup[] = [
  {
    id: "account",
    label: "حساب کاربری",
    items: [
      {
        href: "/user",
        label: "مشخصات",
        icon: <UserIcon className="size-4" aria-hidden="true" />,
        exact: true,
      },
      {
        href: "/user/orders",
        label: "سفارش‌ها",
        icon: <ShoppingBagIcon className="size-4" aria-hidden="true" />,
      },
      {
        href: "/user/payments",
        label: "پرداخت‌ها",
        icon: <CreditCardIcon className="size-4" aria-hidden="true" />,
      },
      {
        href: "/user/support",
        label: "پشتیبانی",
        icon: <MessageSquareIcon className="size-4" aria-hidden="true" />,
      },
    ],
  },
  {
    id: "shortcuts",
    label: "دسترسی سریع",
    items: [
      {
        href: "/#buy-stars",
        label: "خرید استارز",
        icon: <SparklesIcon className="size-4" aria-hidden="true" />,
      },
      {
        href: "/articles",
        label: "مقالات",
        icon: <BookOpenIcon className="size-4" aria-hidden="true" />,
      },
      {
        href: "/",
        label: "صفحه اصلی",
        icon: <HomeIcon className="size-4" aria-hidden="true" />,
        exact: true,
      },
    ],
  },
];

type UserSidebarShellProps = {
  sidebarFooter?: ReactNode;
  topbarActions?: ReactNode;
  children: ReactNode;
};

function UserSidebarShell({ sidebarFooter, topbarActions, children }: UserSidebarShellProps) {
  return (
    <DashboardShell
      panelTitle="پروفایل کاربری"
      panelBadge="کاربر"
      brandHref="/user"
      navGroups={USER_NAV_GROUPS}
      sidebarFooter={sidebarFooter}
      topbarActions={topbarActions}
    >
      {children}
    </DashboardShell>
  );
}

export default UserSidebarShell;
