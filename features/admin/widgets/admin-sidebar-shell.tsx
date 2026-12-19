"use client";

import type { ReactNode } from "react";
import {
  BookOpenIcon,
  ExternalLinkIcon,
  FileTextIcon,
  LayoutDashboardIcon,
  MessageSquareIcon,
  SettingsIcon,
  ShoppingBagIcon,
  StarIcon,
  UsersIcon,
} from "lucide-react";

import DashboardShell, {
  type DashboardNavGroup,
} from "@/shared/view/dashboard-shell/dashboard-shell";

const ADMIN_NAV_GROUPS: DashboardNavGroup[] = [
  {
    id: "main",
    label: "مدیریت اصلی",
    items: [
      {
        href: "/admin",
        label: "نمای کلی",
        icon: <LayoutDashboardIcon className="size-4" aria-hidden="true" />,
        exact: true,
      },
      {
        href: "/admin/users",
        label: "مشتریان و کاربران",
        icon: <UsersIcon className="size-4" aria-hidden="true" />,
      },
      {
        href: "/admin/orders",
        label: "سفارش‌ها",
        icon: <ShoppingBagIcon className="size-4" aria-hidden="true" />,
      },
    ],
  },
  {
    id: "content",
    label: "پشتیبانی و محتوا",
    items: [
      {
        href: "/admin/support",
        label: "پشتیبانی",
        icon: <MessageSquareIcon className="size-4" aria-hidden="true" />,
      },
      {
        href: "/admin/reviews",
        label: "نظرات مشتریان",
        icon: <StarIcon className="size-4" aria-hidden="true" />,
      },
      {
        href: "/admin/articles",
        label: "مقالات",
        icon: <FileTextIcon className="size-4" aria-hidden="true" />,
      },
    ],
  },
  {
    id: "config",
    label: "پیکربندی",
    items: [
      {
        href: "/admin/settings",
        label: "تنظیمات سایت",
        icon: <SettingsIcon className="size-4" aria-hidden="true" />,
      },
    ],
  },
  {
    id: "links",
    label: "دسترسی سریع",
    items: [
      {
        href: "/",
        label: "مشاهده فروشگاه",
        icon: <ExternalLinkIcon className="size-4" aria-hidden="true" />,
        exact: true,
      },
      {
        href: "/articles",
        label: "وبلاگ و مقالات",
        icon: <BookOpenIcon className="size-4" aria-hidden="true" />,
      },
    ],
  },
];

type AdminSidebarShellProps = {
  sidebarFooter?: ReactNode;
  topbarActions?: ReactNode;
  children: ReactNode;
};

function AdminSidebarShell({ sidebarFooter, topbarActions, children }: AdminSidebarShellProps) {
  return (
    <DashboardShell
      panelTitle="پنل مدیریت"
      panelBadge="مدیریت"
      brandHref="/admin"
      navGroups={ADMIN_NAV_GROUPS}
      sidebarFooter={sidebarFooter}
      topbarActions={topbarActions}
    >
      {children}
    </DashboardShell>
  );
}

export default AdminSidebarShell;
