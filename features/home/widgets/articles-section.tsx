import { ArrowLeftIcon } from "lucide-react";

import Flex from "@/shared/ui/flex";
import Text from "@/shared/ui/text";
import Spacer from "@/shared/ui/spacer";
import { Badge } from "@/shared/ui/badge";
import Container from "@/shared/ui/container";
import LinkButton from "@/shared/ui/link-button";
import { RECENT_ARTICLES } from "../home.data";
import ArticlesCarousel from "./articles-carousel";

function ArticlesSection() {
  return (
    <section id="articles" aria-labelledby="articles-heading">
      <Container width="desktop" withPadding>
        <Flex direction="col" alignItems="center" gap="md">
          <Badge variant="outline">وبلاگ و راهنما</Badge>
          <Text id="articles-heading" variant="heading" render="h2">
            جدیدترین مقالات گت استارز
          </Text>
          <Text variant="sub-text">
            ۶ مقاله اخیر درباره استارز تلگرام، امنیت خرید، مینی‌اپ‌ها و کسب درآمد از کانال‌ها
          </Text>
        </Flex>

        <Spacer size="lg" />

        <ArticlesCarousel articles={RECENT_ARTICLES} />

        <Spacer size="lg" />

        <Flex justifyBetween="center">
          <LinkButton href="/articles" variant="outline" size="lg">
            مشاهده همه مقالات
            <ArrowLeftIcon className="size-4" aria-hidden="true" />
          </LinkButton>
        </Flex>
      </Container>
    </section>
  );
}

export default ArticlesSection;
