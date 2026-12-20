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
    <footer className="mobile:rounded-t-[36px] relative overflow-hidden rounded-t-[24px] bg-linear-to-b from-[#13202e] via-[#0e1824] to-[#091018]">
      <Container
        aria-hidden="true"
        className="via-primary/45 pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent to-transparent"
      />
      <Container
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-96 bg-[radial-gradient(ellipse_65%_55%_at_50%_0%,rgba(50,171,231,0.20),rgba(50,171,231,0.06)_48%,transparent_78%)]"
      />
      <Container
        aria-hidden="true"
        className="bg-primary/14 pointer-events-none absolute start-1/4 -top-24 size-72 rounded-full blur-[110px]"
      />
      <Container
        aria-hidden="true"
        className="bg-secondary/10 pointer-events-none absolute end-1/4 top-4 size-56 rounded-full blur-[100px]"
      />
      <Container
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-80 [background-image:linear-gradient(to_right,rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.08)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_60%_65%_at_50%_10%,black,transparent)] [background-size:44px_44px] opacity-15"
      />

      <Container width="desktop" withPadding>
        <Flex
          direction="col"
          alignItems="center"
          gap="lg"
          className="tablet:py-20 relative z-10 py-12 text-center"
        >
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
                <Flex
                  key={badge.title}
                  direction="col"
                  alignItems="center"
                  justifyBetween="center"
                  gap="sm"
                  className="bg-card/70 border-border/70 mobile:p-3 min-w-0 rounded-2xl border p-2 text-center backdrop-blur-sm"
                >
                  <TrustBadgeIcon type={badge.icon} />
                  <Text variant="sub-text" inline>
                    {badge.title}
                  </Text>
                </Flex>
              ))}
            </Grid>
            <Text variant="sub-text">پرداخت تحت نظارت شبکه شاپرک و درگاه رسمی</Text>
          </Flex>
        </Grid>

        <Spacer size="lg" />

        <Separator />

        <Flex
          alignItems="center"
          justifyBetween="space-between"
          wrap="wrap"
          gap="sm"
          className="py-space-lg mobile:text-start text-center"
        >
          <Text variant="sub-text" inline>
            © ۱۴۰۵ گت استارز (GetStars). تمامی حقوق برای فروشگاه استارز تلگرام محفوظ است.
          </Text>
          <Text variant="sub-text" inline>
            طراحی و مهندسی بر پایه نرخ لحظه‌ای و امنیت تراکنش
          </Text>
        </Flex>
      </Container>
    </footer>
  );
}

export default FooterSection;
