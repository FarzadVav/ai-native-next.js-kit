import {
  ArrowLeftIcon,
  CheckCircle2Icon,
  ShieldCheckIcon,
  SparklesIcon,
  ZapIcon,
} from "lucide-react";

import Flex from "@/shared/ui/flex";
import Grid from "@/shared/ui/grid";
import Text from "@/shared/ui/text";
import { Badge } from "@/shared/ui/badge";
import Container from "@/shared/ui/container";
import LinkButton from "@/shared/ui/link-button";
import { HERO_STATS } from "../home.data";

function HeroGraphic() {
  return (
    <div className="relative mx-auto w-full max-w-md py-4">
      <div
        aria-hidden="true"
        className="bg-primary/25 pointer-events-none absolute -inset-4 rounded-full blur-3xl"
      />
      <div
        aria-hidden="true"
        className="bg-secondary/15 pointer-events-none absolute start-6 -bottom-2 size-40 rounded-full blur-2xl"
      />

      <div className="bg-card/85 border-primary/30 p-space-lg relative overflow-hidden rounded-[28px] border shadow-[0_24px_64px_-16px_rgba(0,0,0,0.65)] backdrop-blur-xl">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(50,171,231,0.18),transparent_55%),radial-gradient(circle_at_bottom_right,rgba(247,193,0,0.12),transparent_50%)]"
        />

        <div className="gap-space-lg relative flex flex-col">
          <Flex alignItems="center" justifyBetween="space-between">
            <Badge variant="outline">
              <ZapIcon className="text-primary size-3" aria-hidden="true" />
              تحویل خودکار تلگرام
            </Badge>
            <Badge variant="secondary">
              <SparklesIcon className="size-3" aria-hidden="true" />
              Telegram Stars
            </Badge>
          </Flex>

          <div className="bg-background/80 border-border/80 gap-space-md flex items-center justify-between rounded-2xl border p-4">
            <Flex alignItems="center" gap="md">
              <div className="bg-secondary/15 border-secondary/40 text-secondary flex size-12 shrink-0 items-center justify-center rounded-2xl border shadow-[0_0_24px_-4px_rgba(247,193,0,0.45)]">
                <SparklesIcon className="fill-secondary/80 size-6" aria-hidden="true" />
              </div>
              <Flex direction="col" gap="none">
                <Text variant="title">۱,۰۰۰ استارز</Text>
                <Text variant="sub-text" inline>
                  واریز مستقیم به @getstars_user
                </Text>
              </Flex>
            </Flex>
            <CheckCircle2Icon className="text-primary size-6 shrink-0" aria-hidden="true" />
          </div>

          <Grid cols={2} gap="sm">
            <div className="bg-background/60 border-border/70 flex flex-col gap-1 rounded-2xl border p-3">
              <Text variant="sub-text">وضعیت استعلام</Text>
              <Flex alignItems="center" gap="sm">
                <ShieldCheckIcon className="text-primary size-4 shrink-0" aria-hidden="true" />
                <Text inline>تایید شده</Text>
              </Flex>
            </div>
            <div className="bg-background/60 border-border/70 flex flex-col gap-1 rounded-2xl border p-3">
              <Text variant="sub-text">زمان تکمیل</Text>
              <Text inline>۴۵ ثانیه</Text>
            </div>
          </Grid>

          <div className="bg-primary/10 border-primary/25 flex items-center justify-between rounded-2xl border px-4 py-3">
            <Text variant="sub-text" inline>
              نرخ لحظه‌ای هر استارز
            </Text>
            <Text variant="title">۱,۴۸۰ تومان</Text>
          </div>
        </div>
      </div>
    </div>
  );
}

function HeroSection() {
  return (
    <section aria-labelledby="hero-heading" className="relative">
      <Container width="desktop" withPadding>
        <div className="bg-card/70 border-border/80 px-space-lg tablet:px-14 tablet:pt-16 tablet:pb-24 relative overflow-hidden rounded-[32px] border pt-12 pb-16 shadow-2xl">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(50,171,231,0.28),transparent_60%),radial-gradient(circle_at_80%_20%,rgba(247,193,0,0.12),transparent_40%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 [background-image:linear-gradient(to_right,rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.08)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_80%)] [background-size:48px_48px] opacity-25"
          />

          <div className="relative z-10">
            <Grid cols={{ base: 1, tablet: 2 }} gap="lg" alignItems="center">
              <Flex direction="col" gap="lg">
                <Badge variant="outline">
                  <SparklesIcon
                    className="text-secondary fill-secondary size-3.5"
                    aria-hidden="true"
                  />
                  فروشگاه رسمی و مستقیم استارز تلگرام
                </Badge>

                <div className="gap-space-md flex flex-col">
                  <Text id="hero-heading" variant="heading" render="h1">
                    خرید سریع، امن و بدون واسطه{" "}
                    <span className="from-secondary via-primary to-primary bg-linear-to-l bg-clip-text text-transparent">
                      استارز تلگرام
                    </span>
                  </Text>
                  <Text>
                    با گت استارز، بدون نیاز به رمز عبور و تنها با وارد کردن آیدی تلگرام، استارز مورد
                    نیاز خود را با نرخ لحظه‌ای دلار و پرداخت ریالی امن در کمتر از ۲ دقیقه دریافت
                    کنید.
                  </Text>
                </div>

                <Flex gap="md" wrap="wrap" alignItems="center">
                  <LinkButton href="/#buy-stars" size="lg">
                    <SparklesIcon className="size-4" aria-hidden="true" />
                    شروع خرید استارز
                    <ArrowLeftIcon className="size-4" aria-hidden="true" />
                  </LinkButton>
                  <LinkButton href="/#features" variant="outline" size="lg">
                    آشنایی با امکانات
                  </LinkButton>
                </Flex>
              </Flex>

              <HeroGraphic />
            </Grid>
          </div>
        </div>

        <div className="px-space-sm tablet:-mt-10 relative z-20 mx-auto -mt-8 max-w-5xl">
          <div className="bg-card/95 border-border/90 rounded-wrapper px-space-lg border py-5 shadow-xl backdrop-blur-xl">
            <Grid cols={{ base: 2, mobile: 3, tablet: 5 }} gap="md" alignItems="center">
              {HERO_STATS.map((stat) => (
                <Flex key={stat.label} direction="col" gap="none" alignItems="center">
                  <Text variant="title">{stat.value}</Text>
                  <Text variant="sub-text" inline>
                    {stat.label}
                  </Text>
                </Flex>
              ))}
            </Grid>
          </div>
        </div>
      </Container>
    </section>
  );
}

export default HeroSection;
