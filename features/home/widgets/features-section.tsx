import { Suspense } from "react";

import Flex from "@/shared/ui/flex";
import Grid from "@/shared/ui/grid";
import Text from "@/shared/ui/text";
import Spacer from "@/shared/ui/spacer";
import { Badge } from "@/shared/ui/badge";
import Container from "@/shared/ui/container";
import FeatureIcon from "@/features/settings/widgets/feature-icon";
import { listPublicFeatures } from "@/features/settings/functions/settings.public.function";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card";
import { HOW_TO_BUY_STEPS } from "../home.data";

async function FeaturesListContent() {
  const result = await listPublicFeatures();
  const items = result.success ? (result.data ?? []) : [];

  if (items.length === 0) {
    return (
      <Card>
        <CardContent>
          <Text variant="sub-text">
            {result.success ? "هنوز ویژگی برای نمایش ثبت نشده است." : result.message}
          </Text>
        </CardContent>
      </Card>
    );
  }

  const featuredCards = items.filter((item) => item.isFeatured);
  const standardCards = items.filter((item) => !item.isFeatured);

  return (
    <>
      {featuredCards.length > 0 ? (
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
      ) : null}

      {featuredCards.length > 0 && standardCards.length > 0 ? <Spacer size="lg" /> : null}

      {standardCards.length > 0 ? (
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
      ) : null}
    </>
  );
}

function FeaturesSection() {
  return (
    <section id="features" aria-labelledby="features-heading">
      <Container width="desktop" withPadding>
        <div className="text-center">
          <Flex direction="col" alignItems="center" gap="md">
            <Badge variant="outline">چرا گت استارز؟</Badge>
            <Text id="features-heading" variant="heading" render="h2">
              یک پلتفرم یکپارچه برای خرید استارز
            </Text>
            <Text variant="sub-text">
              سرعت، شفافیت قیمت و امنیت کامل در تمام مراحل خرید و دریافت استارز تلگرام
            </Text>
          </Flex>
        </div>

        <Spacer size="lg" />

        <Suspense
          fallback={
            <Card>
              <CardContent>
                <Text variant="sub-text">در حال بارگذاری ویژگی‌ها...</Text>
              </CardContent>
            </Card>
          }
        >
          <FeaturesListContent />
        </Suspense>

        <Spacer size="element" />

        <div className="text-center">
          <Flex direction="col" alignItems="center" gap="sm">
            <Text variant="title">نحوه شروع و دریافت استارز</Text>
            <Text variant="sub-text">تنها در سه قدم ساده استارز را به اکانت خود اضافه کنید</Text>
          </Flex>
        </div>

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
