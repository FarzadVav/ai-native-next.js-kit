"use client";

import Link from "next/link";
import { createPortal } from "react-dom";
import { useEffect, useState, type ReactNode } from "react";
import { MenuIcon, XIcon } from "lucide-react";

import Flex from "@/shared/ui/flex";
import Container from "@/shared/ui/container";
import { Button } from "@/shared/ui/button";
import BrandLogo from "@/shared/view/brand-logo";

export type HeaderNavLink = {
  href: string;
  label: string;
};

type MobileHeaderMenuProps = {
  links: readonly HeaderNavLink[];
  drawerFooter?: ReactNode;
};

function MobileHeaderMenu({ links, drawerFooter }: MobileHeaderMenuProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const closeMenu = () => setOpen(false);

  return (
    <>
      <Container className="tablet:hidden w-auto shrink-0">
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          aria-label="باز کردن منوی ناوبری"
          aria-expanded={open}
          onClick={() => setOpen(true)}
        >
          <MenuIcon className="size-4" aria-hidden="true" />
        </Button>
      </Container>

      {open
        ? createPortal(
            <Flex
              alignItems="stretch"
              gap="none"
              className="tablet:hidden fixed inset-0 z-50"
              role="dialog"
              aria-modal="true"
              aria-label="منوی ناوبری"
            >
              <Container
                className="fixed inset-0 bg-black/60 backdrop-blur-xs"
                aria-hidden="true"
                onClick={closeMenu}
              />
              <aside className="bg-background text-foreground border-border relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-e shadow-2xl">
                <Flex
                  alignItems="center"
                  justifyBetween="space-between"
                  gap="none"
                  className="border-border min-h-16 gap-2 border-b px-4 py-3"
                >
                  <BrandLogo />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label="بستن منو"
                    onClick={closeMenu}
                  >
                    <XIcon className="size-4" aria-hidden="true" />
                  </Button>
                </Flex>

                <nav
                  className="flex flex-1 flex-col gap-1.5 overflow-y-auto px-3 py-5"
                  aria-label="لینک‌های اصلی"
                >
                  {links.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={closeMenu}
                      className="text-foreground/85 hover:bg-card hover:text-primary flex items-center rounded-lg px-3 py-2.5 text-sm font-medium transition-colors"
                    >
                      {item.label}
                    </Link>
                  ))}
                </nav>

                {drawerFooter ? (
                  <Container className="border-border border-t p-3" onClick={closeMenu}>
                    <Flex direction="col" gap="sm" alignItems="stretch">
                      {drawerFooter}
                    </Flex>
                  </Container>
                ) : null}
              </aside>
            </Flex>,
            document.body,
          )
        : null}
    </>
  );
}

export default MobileHeaderMenu;
