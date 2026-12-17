import {
  AtSignIcon,
  GiftIcon,
  HeadphonesIcon,
  ShieldCheckIcon,
  TrendingUpIcon,
  ZapIcon,
} from "lucide-react";

import Flex from "@/shared/ui/flex";
import Grid from "@/shared/ui/grid";
import Text from "@/shared/ui/text";
import Spacer from "@/shared/ui/spacer";
import { Badge } from "@/shared/ui/badge";
import Container from "@/shared/ui/container";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card";
import { HOME_FEATURES, HOW_TO_BUY_STEPS, type FeatureItem } from "../home.data";

function FeatureIcon({ icon }: { icon: FeatureItem["icon"] }) {
  switch (icon) {
    case "zap":
      return <ZapIcon className="text-primary size-6" aria-hidden="true" />;
    case "at-sign":
      return <AtSignIcon className="text-secondary size-6" aria-hidden="true" />;
    case "trending-up":
      return <TrendingUpIcon className="text-primary size-6" aria-hidden="true" />;
    case "shield-check":
      return <ShieldCheckIcon className="text-primary size-6" aria-hidden="true" />;
    case "gift":
      return <GiftIcon className="text-secondary size-6" aria-hidden="true" />;
    case "headphones":
      return <HeadphonesIcon className="text-primary size-6" aria-hidden="true" />;
  }
}

function FeaturesSection() {
  const featuredCards = HOME_FEATURES.filter((item) => item.featured);
  const standardCards = HOME_FEATURES.filter((item) => !item.featured);

  return (
    <section id="features" aria-labelledby="features-heading">
      <Container width="desktop" withPadding>
        <Flex direction="col" alignItems="center" gap="md">
          <Badge variant="outline">چرا گت استارز؟</Badge>
          <Text id="features-heading" variant="heading" render="h2">
            یک پلتفرم یکپارچه برای خرید استارز
          </Text>
          <Text variant="sub-text">
            سرعت، شفافیت قیمت و امنیت کامل در تمام مراحل خرید و دریافت استارز تلگرام
          </Text>
        </Flex>

        <Spacer size="lg" />

        <Grid cols={{ base: 1, tablet: 2 }} gap="lg">
          {featuredCards.map((item) => (
            <Card
              key={item.id}
              className="border-primary/25 from-card via-card to-primary/15 relative overflow-hidden bg-linear-to-br"
            >
              <CardHeader>
                <Flex alignItems="center" justifyBetween="space-between" wrap="wrap">
                  <div className="bg-primary/15 border-primary/30 flex size-12 items-center justify-center rounded-2xl border">
                    <FeatureIcon icon={item.icon} />
                  </div>
                  {item.badge ? <Badge variant="secondary">{item.badge}</Badge> : null}
                </Flex>
                <Spacer size="sm" />
                <CardTitle className="text-lg">{item.title}</CardTitle>
                <CardDescription className="leading-relaxed">{item.description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </Grid>

        <Spacer size="lg" />

        <Grid cols={{ base: 1, mobile: 2, tablet: 4 }} gap="md">
          {standardCards.map((item) => (
            <Card key={item.id} className="border-border/80 justify-between">
              <CardHeader>
                <div className="bg-background/80 border-border flex size-11 items-center justify-center rounded-2xl border">
                  <FeatureIcon icon={item.icon} />
                </div>
                <Spacer size="sm" />
                <CardTitle>{item.title}</CardTitle>
                <CardDescription className="leading-relaxed">{item.description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </Grid>

        <Spacer size="element" />

        <Flex direction="col" alignItems="center" gap="sm">
          <Text variant="title">نحوه شروع و دریافت استارز</Text>
          <Text variant="sub-text">تنها در سه قدم ساده استارز را به اکانت خود اضافه کنید</Text>
        </Flex>

        <Spacer size="lg" />

        <Grid cols={{ base: 1, tablet: 3 }} gap="md">
          {HOW_TO_BUY_STEPS.map((item, index) => (
            <Card key={item.step} className="border-border/80 bg-card/70">
              <CardContent className="gap-space-sm flex flex-col pt-2">
                <Flex alignItems="center" justifyBetween="space-between">
                  <Badge variant={index === 2 ? "secondary" : "outline"}>{item.step}</Badge>
                  <Text variant="sub-text" inline>
                    ۰{index + 1}
                  </Text>
                </Flex>
                <Text variant="title">{item.title}</Text>
                <Text variant="sub-text">{item.description}</Text>
              </CardContent>
            </Card>
          ))}
        </Grid>
      </Container>
    </section>
  );
}

export default FeaturesSection;
