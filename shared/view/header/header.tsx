import Flex from "@/shared/ui/flex";
import Container from "@/shared/ui/container";
import LinkButton from "@/shared/ui/link-button";
import BrandLogo from "@/shared/view/brand-logo";
import AuthGuard from "@/features/user/providers/auth-guard";
import LoginButton from "@/features/user/widgets/login-button";
import MobileHeaderMenu, { type HeaderNavLink } from "./mobile-header-menu";

const HEADER_NAV_LINKS: readonly HeaderNavLink[] = [
  { href: "/", label: "صفحه اصلی" },
  { href: "/#buy-stars", label: "خرید استارز" },
  { href: "/#features", label: "امکانات" },
  { href: "/#reviews", label: "نظرات" },
  { href: "/#faq", label: "سوالات متداول" },
  { href: "/articles", label: "مقالات" },
] as const;

function HeaderNavLinks() {
  return (
    <Flex alignItems="center" gap="sm" wrap="wrap">
      {HEADER_NAV_LINKS.map((item) => (
        <LinkButton key={item.href} href={item.href} variant="ghost" size="sm">
          {item.label}
        </LinkButton>
      ))}
    </Flex>
  );
}

function Header() {
  return (
    <header className="bg-background/80 border-border/80 mobile:min-h-20 sticky top-0 z-40 grid min-h-16 items-center border-b backdrop-blur-xl">
      <Container width="desktop" withPadding>
        <AuthGuard
          suspenseFallback={
            <Flex alignItems="center" justifyBetween="space-between" gap="sm">
              <div className="min-w-0 shrink-0">
                <BrandLogo />
              </div>
              <div className="tablet:block hidden">
                <HeaderNavLinks />
              </div>
              <Flex alignItems="center" gap="sm">
                <div className="mobile:block hidden">
                  <LinkButton href="/#buy-stars" size="sm">
                    خرید استارز
                  </LinkButton>
                </div>
                <MobileHeaderMenu
                  links={HEADER_NAV_LINKS}
                  drawerFooter={
                    <LinkButton href="/#buy-stars" size="sm">
                      خرید استارز
                    </LinkButton>
                  }
                />
              </Flex>
            </Flex>
          }
          fallback={
            <Flex alignItems="center" justifyBetween="space-between" gap="sm">
              <div className="min-w-0 shrink-0">
                <BrandLogo />
              </div>
              <div className="tablet:block hidden">
                <HeaderNavLinks />
              </div>
              <Flex alignItems="center" gap="sm">
                <div className="mobile:block hidden">
                  <LinkButton href="/#buy-stars" variant="outline" size="sm">
                    خرید سریع
                  </LinkButton>
                </div>
                <LoginButton size="sm">ورود / ثبت نام</LoginButton>
                <MobileHeaderMenu
                  links={HEADER_NAV_LINKS}
                  drawerFooter={
                    <LinkButton href="/#buy-stars" variant="outline" size="sm">
                      خرید سریع
                    </LinkButton>
                  }
                />
              </Flex>
            </Flex>
          }
        >
          {(session) => (
            <Flex alignItems="center" justifyBetween="space-between" gap="sm">
              <div className="min-w-0 shrink-0">
                <BrandLogo />
              </div>
              <div className="tablet:block hidden">
                <HeaderNavLinks />
              </div>
              <Flex alignItems="center" gap="sm">
                <LinkButton href="/user" variant="outline" size="sm">
                  پروفایل
                </LinkButton>
                {session.role === "admin" ? (
                  <div className="mobile:block hidden">
                    <LinkButton href="/admin" variant="secondary" size="sm">
                      مدیریت
                    </LinkButton>
                  </div>
                ) : null}
                <MobileHeaderMenu
                  links={HEADER_NAV_LINKS}
                  drawerFooter={
                    <>
                      <LinkButton href="/user" variant="outline" size="sm">
                        پروفایل کاربری
                      </LinkButton>
                      {session.role === "admin" ? (
                        <LinkButton href="/admin" variant="secondary" size="sm">
                          پنل مدیریت
                        </LinkButton>
                      ) : null}
                    </>
                  }
                />
              </Flex>
            </Flex>
          )}
        </AuthGuard>
      </Container>
    </header>
  );
}

export default Header;
