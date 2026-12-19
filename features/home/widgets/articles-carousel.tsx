"use client";

import Link from "next/link";
import { ArrowLeftIcon, ClockIcon } from "lucide-react";

import Flex from "@/shared/ui/flex";
import Text from "@/shared/ui/text";
import Spacer from "@/shared/ui/spacer";
import LinkButton from "@/shared/ui/link-button";
import { Carousel, CarouselContent, CarouselItem } from "@/shared/ui/carousel";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/shared/ui/card";
import ArticleCover from "@/features/articles/widgets/article-cover";
import { formatReadTime } from "@/features/articles/articles.helpers";
import type { ArticleListItemDTO } from "@/features/articles/articles.types";
import CarouselFooterBar from "./carousel-controls";

const DATE_FORMATTER = new Intl.DateTimeFormat("fa-IR", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

type ArticlesCarouselProps = {
  articles: ArticleListItemDTO[];
};

function ArticlesCarousel({ articles }: ArticlesCarouselProps) {
  if (articles.length === 0) {
    return null;
  }

  return (
    <Carousel
      opts={{
        align: "start",
        direction: "rtl",
        loop: articles.length > 3,
      }}
      className="w-full"
    >
      <CarouselContent>
        {articles.map((article) => {
          const publishedDate = article.publishedAt ?? article.createdAt;
          return (
            <CarouselItem key={article.id} className="mobile:basis-1/2 tablet:basis-1/3">
              <Card className="h-full justify-between overflow-hidden pt-0">
                <div>
                  <Link href={`/articles/${encodeURIComponent(article.slug)}`}>
                    <ArticleCover
                      title={article.title}
                      imageUrl={article.imageUrl}
                      category={article.category}
                    />
                  </Link>

                  <Spacer size="md" />

                  <CardHeader>
                    <Link href={`/articles/${encodeURIComponent(article.slug)}`}>
                      <CardTitle className="hover:text-primary leading-snug transition-colors">
                        {article.title}
                      </CardTitle>
                    </Link>
                  </CardHeader>

                  <Spacer size="sm" />

                  <CardContent>
                    <Text variant="sub-text">{article.excerpt}</Text>
                  </CardContent>
                </div>

                <CardFooter className="pt-space-md gap-space-sm flex-wrap justify-between border-t">
                  <Flex alignItems="center" gap="sm" wrap="wrap">
                    <ClockIcon className="text-muted-foreground size-3.5" aria-hidden="true" />
                    <Text variant="sub-text" inline>
                      {formatReadTime(article.readTimeMinutes)}
                    </Text>
                    <Text variant="sub-text" inline>
                      • {DATE_FORMATTER.format(new Date(publishedDate))}
                    </Text>
                  </Flex>

                  <LinkButton
                    href={`/articles/${encodeURIComponent(article.slug)}`}
                    variant="ghost"
                    size="sm"
                  >
                    مطالعه
                    <ArrowLeftIcon className="size-3.5" aria-hidden="true" />
                  </LinkButton>
                </CardFooter>
              </Card>
            </CarouselItem>
          );
        })}
      </CarouselContent>

      <Spacer size="lg" />

      <CarouselFooterBar prevLabel="مقاله قبلی" nextLabel="مقاله بعدی" />
    </Carousel>
  );
}

export default ArticlesCarousel;
