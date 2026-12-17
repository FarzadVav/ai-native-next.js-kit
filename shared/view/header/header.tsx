import Flex from "@/shared/ui/flex";
import Text from "@/shared/ui/text";
import Container from "@/shared/ui/container";
import LinkButton from "@/shared/ui/link-button";
import BrandLogo from "@/shared/view/brand-logo";
import AuthGuard from "@/features/user/providers/auth-guard";
import LoginButton from "@/features/user/widgets/login-button";
import LogoutButton from "@/features/user/widgets/logout-button";

const HEADER_NAV_LINKS = [
  { href: "/", label: "صفحه اصلی" },
  { href: "/#buy-stars", label: "خرید استارز" },
  { href: "/#features", label: "امکانات" },
  { href: "/#reviews", label: "نظرات" },
  { href: "/#faq", label: "سوالات متداول" },
  { href: "/#articles", label: "مقالات" },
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
    <header className="bg-background/80 border-border/80 sticky top-0 z-40 grid min-h-20 items-center border-b backdrop-blur-xl">
      <Container width="desktop" withPadding>
        <AuthGuard
          suspenseFallback={
            <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="md">
              <BrandLogo />
              <div className="tablet:block hidden">
                <HeaderNavLinks />
              </div>
              <LinkButton href="/#buy-stars" size="sm">
                خرید استارز
              </LinkButton>
            </Flex>
          }
          fallback={
            <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="md">
              <BrandLogo />
              <div className="tablet:block hidden">
                <HeaderNavLinks />
              </div>
              <Flex alignItems="center" gap="sm">
                <LinkButton href="/#buy-stars" variant="outline" size="sm">
                  خرید سریع
                </LinkButton>
                <LoginButton size="sm">ورود / ثبت‌نام</LoginButton>
              </Flex>
            </Flex>
          }
        >
          {(session) => (
            <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="md">
              <BrandLogo />
              <div className="tablet:block hidden">
                <HeaderNavLinks />
              </div>
              <Flex alignItems="center" gap="sm" wrap="wrap">
                <Text variant="sub-text" inline>
                  {session.phoneNumber}
                </Text>
                <LinkButton href="/user" variant="outline" size="sm">
                  پروفایل کاربری
                </LinkButton>
                {session.role === "admin" ? (
                  <LinkButton href="/admin" variant="secondary" size="sm">
                    مدیریت
                  </LinkButton>
                ) : null}
                <LogoutButton size="sm" />
              </Flex>
            </Flex>
          )}
        </AuthGuard>
      </Container>
    </header>
  );
}

export default Header;
