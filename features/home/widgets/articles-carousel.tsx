"use client";

import { ArrowLeftIcon, BookOpenIcon, ClockIcon, SparklesIcon } from "lucide-react";

import Flex from "@/shared/ui/flex";
import Text from "@/shared/ui/text";
import Spacer from "@/shared/ui/spacer";
import { Badge } from "@/shared/ui/badge";
import LinkButton from "@/shared/ui/link-button";
import { Carousel, CarouselContent, CarouselItem } from "@/shared/ui/carousel";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/shared/ui/card";
import CarouselFooterBar from "./carousel-controls";
import type { ArticleItem } from "../home.data";

type ArticlesCarouselProps = {
  articles: ArticleItem[];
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
        loop: true,
      }}
      className="w-full"
    >
      <CarouselContent>
        {articles.map((article) => (
          <CarouselItem key={article.id} className="mobile:basis-1/2 tablet:basis-1/3">
            <Card className="h-full justify-between">
              <div>
                <div className="p-space-lg relative flex h-40 w-full flex-col justify-between overflow-hidden bg-linear-to-br from-[#133256] via-[#1c5998] to-[#32abe7]/70">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 [background-image:linear-gradient(to_right,rgba(255,255,255,0.12)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.12)_1px,transparent_1px)] [background-size:28px_28px] opacity-25"
                  />
                  <Flex alignItems="center" justifyBetween="space-between">
                    <Badge variant="secondary">{article.category}</Badge>
                    <SparklesIcon className="text-secondary/80 size-5" aria-hidden="true" />
                  </Flex>
                  <Flex alignItems="center" gap="sm">
                    <BookOpenIcon className="size-4 text-white/90" aria-hidden="true" />
                    <Text variant="sub-text" inline>
                      مجله گت استارز
                    </Text>
                  </Flex>
                </div>

                <Spacer size="md" />

                <CardHeader>
                  <CardTitle className="leading-snug">{article.title}</CardTitle>
                </CardHeader>

                <Spacer size="sm" />

                <CardContent>
                  <Text variant="sub-text">{article.excerpt}</Text>
                </CardContent>
              </div>

              <CardFooter className="pt-space-md justify-between border-t">
                <Flex alignItems="center" gap="sm">
                  <ClockIcon className="text-muted-foreground size-3.5" aria-hidden="true" />
                  <Text variant="sub-text" inline>
                    {article.readTime}
                  </Text>
                  <Text variant="sub-text" inline>
                    • {article.publishedAt}
                  </Text>
                </Flex>

                <LinkButton href={`/articles/${article.slug}`} variant="ghost" size="sm">
                  مطالعه
                  <ArrowLeftIcon className="size-3.5" aria-hidden="true" />
                </LinkButton>
              </CardFooter>
            </Card>
          </CarouselItem>
        ))}
      </CarouselContent>

      <Spacer size="lg" />

      <CarouselFooterBar prevLabel="مقاله قبلی" nextLabel="مقاله بعدی" />
    </Carousel>
  );
}

export default ArticlesCarousel;
