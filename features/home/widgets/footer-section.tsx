import Link from "next/link";
import {
  ArrowLeftIcon,
  BadgeCheckIcon,
  LockIcon,
  MessageCircleIcon,
  SendIcon,
  ShieldCheckIcon,
  SparklesIcon,
} from "lucide-react";

import Flex from "@/shared/ui/flex";
import Grid from "@/shared/ui/grid";
import Text from "@/shared/ui/text";
import Spacer from "@/shared/ui/spacer";
import Container from "@/shared/ui/container";
import { Separator } from "@/shared/ui/separator";
import LinkButton from "@/shared/ui/link-button";
import BrandLogo from "@/shared/view/brand-logo";

const FOOTER_INTERNAL_LINKS = [
  { href: "/", label: "صفحه اصلی" },
  { href: "/#buy-stars", label: "خرید استارز تلگرام" },
  { href: "/#features", label: "خدمات و ویژگی‌ها" },
  { href: "/#reviews", label: "نظرات مشتریان" },
  { href: "/#faq", label: "سوالات متداول" },
  { href: "/#articles", label: "مقالات آموزشی" },
  { href: "/user", label: "پروفایل کاربری" },
] as const;

const FOOTER_SOCIAL_LINKS = [
  { href: "https://t.me", label: "کانال تلگرام گت استارز" },
  { href: "https://t.me", label: "پشتیبانی تلگرام" },
  { href: "https://instagram.com", label: "اینستاگرام گت استارز" },
  { href: "https://x.com", label: "ایکس (توییتر) گت استارز" },
] as const;

const TRUST_BADGES = [
  { title: "اینماد", subtitle: "نماد اعتماد الکترونیکی", icon: "badge" },
  { title: "ساماندهی", subtitle: "نشان ملی ثبت دیجیتال", icon: "shield" },
  { title: "زرین‌پال", subtitle: "پرداخت امن بانکی", icon: "lock" },
] as const;

function TrustBadgeIcon({ type }: { type: (typeof TRUST_BADGES)[number]["icon"] }) {
  switch (type) {
    case "badge":
      return <BadgeCheckIcon className="text-primary size-6" aria-hidden="true" />;
    case "shield":
      return <ShieldCheckIcon className="text-secondary size-6" aria-hidden="true" />;
    case "lock":
      return <LockIcon className="text-primary size-6" aria-hidden="true" />;
  }
}

function FooterSection() {
  return (
    <footer className="border-border/80 relative overflow-hidden rounded-t-[36px] border-t bg-[#0f1720]">
      <div
        aria-hidden="true"
        className="border-primary/50 pointer-events-none absolute start-1/2 -top-24 h-48 w-[85%] max-w-4xl -translate-x-1/2 rounded-[100%] border-2 shadow-[0_0_80px_18px_rgba(50,171,231,0.38)] rtl:translate-x-1/2"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-[radial-gradient(ellipse_at_top,rgba(50,171,231,0.22),transparent_65%)]"
      />

      <Container width="desktop" withPadding>
        <div className="tablet:py-20 relative z-10 py-16 text-center">
          <Flex direction="col" alignItems="center" gap="lg">
            <Text variant="heading" render="h2">
              سفارش استارز تلگرام خود را همین حالا ثبت کنید
            </Text>
            <Text variant="sub-text">
              کمتر از ۲ دقیقه تا دریافت آنی استارز در حساب تلگرام شما، با پشتیبانی ۲۴ ساعته و نرخ
              لحظه‌ای دلار
            </Text>
            <Flex gap="md" wrap="wrap" justifyBetween="center">
              <LinkButton href="/#buy-stars" size="lg">
                <SparklesIcon className="size-4" aria-hidden="true" />
                خرید استارز
                <ArrowLeftIcon className="size-4" aria-hidden="true" />
              </LinkButton>
              <LinkButton href="/user/support" variant="outline" size="lg">
                <MessageCircleIcon className="size-4" aria-hidden="true" />
                ارتباط با پشتیبانی
              </LinkButton>
            </Flex>
          </Flex>
        </div>

        <Separator />

        <Spacer size="lg" />

        <Grid cols={{ base: 1, mobile: 2, tablet: 4 }} gap="lg">
          <Flex direction="col" gap="md">
            <BrandLogo showSubtext />
            <Text variant="sub-text">
              گت استارز (GetStars) پلتفرم تخصصی خرید سریع، قانونی و بدون واسطه ارز دیجیتال استارز
              تلگرام است که با اتصال مستقیم به درگاه پرداخت امن و استعلام لحظه‌ای حساب تلگرام،
              تجربه‌ای مطمئن برای کاربران ایرانی فراهم می‌کند.
            </Text>
          </Flex>

          <Flex direction="col" gap="sm">
            <Text variant="title">دسترسی سریع</Text>
            <Flex direction="col" gap="sm">
              {FOOTER_INTERNAL_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-muted-foreground hover:text-primary text-sm transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </Flex>
          </Flex>

          <Flex direction="col" gap="sm">
            <Text variant="title">شبکه‌های اجتماعی</Text>
            <Flex direction="col" gap="sm">
              {FOOTER_SOCIAL_LINKS.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  className="text-muted-foreground hover:text-primary inline-flex items-center gap-2 text-sm transition-colors"
                >
                  <SendIcon className="size-3.5 shrink-0" aria-hidden="true" />
                  {social.label}
                </a>
              ))}
            </Flex>
          </Flex>

          <Flex direction="col" gap="sm">
            <Text variant="title">نمادهای اعتماد</Text>
            <Grid cols={3} gap="sm">
              {TRUST_BADGES.map((badge) => (
                <div
                  key={badge.title}
                  className="bg-card/80 border-border/80 flex flex-col items-center justify-center gap-1.5 rounded-2xl border p-3 text-center"
                >
                  <TrustBadgeIcon type={badge.icon} />
                  <Text variant="sub-text" inline>
                    {badge.title}
                  </Text>
                </div>
              ))}
            </Grid>
            <Text variant="sub-text">پرداخت تحت نظارت شبکه شاپرک و درگاه رسمی</Text>
          </Flex>
        </Grid>

        <Spacer size="lg" />

        <Separator />

        <div className="py-space-lg">
          <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="sm">
            <Text variant="sub-text" inline>
              © ۱۴۰۵ گت استارز (GetStars). تمامی حقوق برای فروشگاه استارز تلگرام محفوظ است.
            </Text>
            <Text variant="sub-text" inline>
              طراحی و مهندسی بر پایه نرخ لحظه‌ای و امنیت تراکنش
            </Text>
          </Flex>
        </div>
      </Container>
    </footer>
  );
}

export default FooterSection;
