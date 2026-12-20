"use client";

import Link from "next/link";
import { Suspense, useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { MenuIcon, XIcon } from "lucide-react";

import Flex from "@/shared/ui/flex";
import Text from "@/shared/ui/text";
import Container from "@/shared/ui/container";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import BrandLogo from "@/shared/view/brand-logo";

export type DashboardNavItem = {
  href: string;
  label: string;
  icon: ReactNode;
  exact?: boolean;
};

export type DashboardNavGroup = {
  id: string;
  label: string;
  items: DashboardNavItem[];
};

type DashboardShellProps = {
  panelTitle: string;
  panelBadge: string;
  brandHref: string;
  navGroups: DashboardNavGroup[];
  sidebarFooter?: ReactNode;
  topbarActions?: ReactNode;
  children: ReactNode;
};

function isNavItemActive(pathname: string, item: DashboardNavItem): boolean {
  if (item.href.startsWith("/#") || item.href === "/") {
    return pathname === item.href;
  }

  return item.exact
    ? pathname === item.href
    : pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function resolveActiveTitle(pathname: string, navGroups: DashboardNavGroup[], fallback: string) {
  for (const group of navGroups) {
    for (const item of group.items) {
      if (isNavItemActive(pathname, item)) {
        return item.label;
      }
    }
  }

  return fallback;
}

function SidebarNavList({
  navGroups,
  onNavigate,
}: {
  navGroups: DashboardNavGroup[];
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-1 flex-col gap-6 overflow-y-auto px-3 py-5" aria-label="منوی پنل">
      {navGroups.map((group) => (
        <Flex key={group.id} direction="col" alignItems="stretch" gap="sm">
          <Container className="px-3 pb-1">
            <Text variant="sub-text" inline>
              {group.label}
            </Text>
          </Container>

          {group.items.map((item) => {
            const active = isNavItemActive(pathname, item);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={
                  active
                    ? "bg-sidebar-primary/15 text-sidebar-primary border-sidebar-primary/30 flex items-center gap-3 rounded-lg border px-3 py-2.5 text-sm font-semibold transition-colors"
                    : "text-sidebar-foreground/80 hover:bg-background/50 hover:text-sidebar-foreground flex items-center gap-3 rounded-lg border border-transparent px-3 py-2.5 text-sm font-medium transition-colors"
                }
              >
                <Text inline className="flex size-5 shrink-0 items-center justify-center text-sm">
                  {item.icon}
                </Text>
                <Text inline className="truncate text-sm">
                  {item.label}
                </Text>
              </Link>
            );
          })}
        </Flex>
      ))}
    </nav>
  );
}

function SidebarNavFallback({ navGroups }: { navGroups: DashboardNavGroup[] }) {
  return (
    <nav className="flex flex-1 flex-col gap-6 overflow-y-auto px-3 py-5" aria-label="منوی پنل">
      {navGroups.map((group) => (
        <Flex key={group.id} direction="col" alignItems="stretch" gap="sm">
          <Container className="px-3 pb-1">
            <Text variant="sub-text" inline>
              {group.label}
            </Text>
          </Container>
          {group.items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sidebar-foreground/70 flex items-center gap-3 rounded-lg border border-transparent px-3 py-2.5 text-sm font-medium"
            >
              <Text inline className="flex size-5 shrink-0 items-center justify-center text-sm">
                {item.icon}
              </Text>
              <Text inline className="truncate text-sm">
                {item.label}
              </Text>
            </Link>
          ))}
        </Flex>
      ))}
    </nav>
  );
}

function TopbarCurrentTitle({
  navGroups,
  fallback,
}: {
  navGroups: DashboardNavGroup[];
  fallback: string;
}) {
  const pathname = usePathname();
  return (
    <Text inline className="mobile:text-xl truncate text-base font-semibold">
      {resolveActiveTitle(pathname, navGroups, fallback)}
    </Text>
  );
}

function DashboardShell({
  panelTitle,
  panelBadge,
  brandHref,
  navGroups,
  sidebarFooter,
  topbarActions,
  children,
}: DashboardShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  const closeMobile = () => setMobileOpen(false);

  return (
    <Flex alignItems="stretch" gap="none" className="bg-background min-h-dvh w-full">
      {/* Desktop persistent sidebar */}
      <aside className="bg-sidebar text-sidebar-foreground border-sidebar-border tablet:flex sticky top-0 hidden h-dvh w-72 shrink-0 flex-col border-e">
        <Flex
          alignItems="center"
          justifyBetween="space-between"
          gap="none"
          className="border-sidebar-border min-h-16 gap-2 border-b px-4 py-3"
        >
          <BrandLogo href={brandHref} />
          <Badge variant="outline">{panelBadge}</Badge>
        </Flex>

        <Suspense fallback={<SidebarNavFallback navGroups={navGroups} />}>
          <SidebarNavList navGroups={navGroups} />
        </Suspense>

        {sidebarFooter ? (
          <Container className="border-sidebar-border border-t p-3">{sidebarFooter}</Container>
        ) : null}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen ? (
        <Flex
          alignItems="stretch"
          gap="none"
          className="tablet:hidden fixed inset-0 z-50"
          role="dialog"
          aria-modal="true"
          aria-label={panelTitle}
        >
          <Container
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            aria-hidden="true"
            onClick={closeMobile}
          />
          <aside className="bg-sidebar text-sidebar-foreground border-sidebar-border relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-e shadow-2xl">
            <Flex
              alignItems="center"
              justifyBetween="space-between"
              gap="none"
              className="border-sidebar-border min-h-16 gap-2 border-b px-4 py-3"
            >
              <BrandLogo href={brandHref} />
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="بستن منو"
                onClick={closeMobile}
              >
                <XIcon className="size-4" aria-hidden="true" />
              </Button>
            </Flex>

            <Suspense fallback={<SidebarNavFallback navGroups={navGroups} />}>
              <SidebarNavList navGroups={navGroups} onNavigate={closeMobile} />
            </Suspense>

            {sidebarFooter ? (
              <Container className="border-sidebar-border border-t p-3">{sidebarFooter}</Container>
            ) : null}
          </aside>
        </Flex>
      ) : null}

      {/* Main content column */}
      <Flex direction="col" alignItems="stretch" gap="none" className="min-w-0 flex-1">
        <header className="bg-background/85 border-border mobile:px-4 tablet:px-6 sticky top-0 z-30 flex min-h-16 flex-wrap items-center justify-between gap-2 border-b px-3 py-2 backdrop-blur-xl">
          <Flex alignItems="center" gap="none" className="min-w-0 flex-1 gap-2">
            <Container className="tablet:hidden w-auto shrink-0">
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                aria-label="باز کردن منو"
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen(true)}
              >
                <MenuIcon className="size-4" aria-hidden="true" />
              </Button>
            </Container>

            <Container className="w-auto min-w-0 truncate">
              <Suspense
                fallback={
                  <Text inline className="mobile:text-xl truncate text-base font-semibold">
                    {panelTitle}
                  </Text>
                }
              >
                <TopbarCurrentTitle navGroups={navGroups} fallback={panelTitle} />
              </Suspense>
            </Container>
          </Flex>

          {topbarActions ? (
            <Flex alignItems="center" wrap="wrap" gap="sm" className="mobile:gap-2 shrink-0">
              {topbarActions}
            </Flex>
          ) : null}
        </header>

        <main className="mobile:px-3 tablet:px-4 min-w-0 flex-1 px-2 pb-6">{children}</main>
      </Flex>
    </Flex>
  );
}

export default DashboardShell;
