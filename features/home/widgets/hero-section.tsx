import { ArrowLeftIcon, SparklesIcon } from "lucide-react";

import Flex from "@/shared/ui/flex";
import Grid from "@/shared/ui/grid";
import Text from "@/shared/ui/text";
import { Badge } from "@/shared/ui/badge";
import Container from "@/shared/ui/container";
import LinkButton from "@/shared/ui/link-button";
import { HERO_STATS } from "../home.data";

function HeroSection() {
  return (
    <section aria-labelledby="hero-heading" className="relative">
      <Container width="desktop" withPadding>
        <div className="bg-card/70 border-border/80 mobile:rounded-[32px] mobile:px-space-lg mobile:pt-16 mobile:pb-24 tablet:px-16 tablet:pt-24 tablet:pb-32 relative overflow-hidden rounded-[24px] border px-4 pt-10 pb-20 shadow-2xl">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(50,171,231,0.3),transparent_60%),radial-gradient(circle_at_50%_30%,rgba(247,193,0,0.12),transparent_45%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 [background-image:linear-gradient(to_right,rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.08)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_80%)] [background-size:48px_48px] opacity-25"
          />

          <div className="gap-space-lg relative z-10 mx-auto flex max-w-4xl flex-col items-center text-center">
            <Badge variant="outline">
              <SparklesIcon className="text-secondary fill-secondary size-3.5" aria-hidden="true" />
              فروشگاه رسمی و مستقیم استارز تلگرام
            </Badge>

            <div className="gap-space-lg mobile:[&_h1]:text-4xl tablet:[&_h1]:text-5xl tablet:[&_h1]:leading-tight tablet:[&_p]:text-lg [&_p]:text-foreground/85 flex flex-col items-center [&_h1]:text-2xl [&_h1]:leading-snug [&_p]:max-w-2xl [&_p]:leading-relaxed">
              <Text id="hero-heading" variant="heading" render="h1">
                خرید سریع، امن و بدون واسطه{" "}
                <span className="from-secondary via-primary to-primary bg-linear-to-l bg-clip-text text-transparent">
                  استارز تلگرام
                </span>
              </Text>
              <Text>
                با گت استارز، بدون نیاز به رمز عبور و تنها با وارد کردن آیدی تلگرام، استارز مورد
                نیاز خود را با نرخ لحظه‌ای دلار و پرداخت ریالی امن در کمتر از ۲ دقیقه دریافت کنید.
              </Text>
            </div>

            <Flex gap="md" wrap="wrap" alignItems="center" justifyBetween="center">
              <LinkButton href="/#buy-stars" size="lg">
                <SparklesIcon className="size-4" aria-hidden="true" />
                شروع خرید استارز
                <ArrowLeftIcon className="size-4" aria-hidden="true" />
              </LinkButton>
              <LinkButton href="/#features" variant="outline" size="lg">
                آشنایی با امکانات
              </LinkButton>
            </Flex>
          </div>
        </div>

        <div className="px-space-sm tablet:-mt-10 relative z-20 mx-auto -mt-8 max-w-5xl">
          <div className="bg-card/95 border-border/90 rounded-wrapper mobile:px-space-lg border px-4 py-5 text-center shadow-xl backdrop-blur-xl">
            <Grid cols={{ base: 2, mobile: 3, tablet: 5 }} gap="md" alignItems="center">
              {HERO_STATS.map((stat) => (
                <div key={stat.label} className="mobile:last:col-span-1 last:col-span-2">
                  <Flex direction="col" gap="none" alignItems="center">
                    <Text variant="title">{stat.value}</Text>
                    <Text variant="sub-text" inline>
                      {stat.label}
                    </Text>
                  </Flex>
                </div>
              ))}
            </Grid>
          </div>
        </div>
      </Container>
    </section>
  );
}

export default HeroSection;
