"use client";

import { useState } from "react";
import { ArrowLeftIcon, BookOpenIcon, ClockIcon, SparklesIcon } from "lucide-react";

import Flex from "@/shared/ui/flex";
import Grid from "@/shared/ui/grid";
import Text from "@/shared/ui/text";
import Spacer from "@/shared/ui/spacer";
import { Badge } from "@/shared/ui/badge";
import LinkButton from "@/shared/ui/link-button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/shared/ui/card";
import CarouselControls from "./carousel-controls";
import type { ArticleItem } from "../home.data";

type ArticlesCarouselProps = {
  articles: ArticleItem[];
};

function ArticlesCarousel({ articles }: ArticlesCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (articles.length === 0) {
    return null;
  }

  const visibleSlots = [0, 1, 2].map((offset) => ({
    offset,
    article: articles[(activeIndex + offset) % articles.length],
  }));

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + articles.length) % articles.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % articles.length);
  };

  return (
    <div>
      <Grid cols={{ base: 1, mobile: 2, tablet: 3 }} gap="md">
        {visibleSlots.map(({ offset, article }) => {
          const visibilityClass =
            offset === 1 ? "hidden mobile:flex" : offset === 2 ? "hidden tablet:flex" : "flex";

          return (
            <Card key={`${article.id}-${offset}`} className={`${visibilityClass} justify-between`}>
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
          );
        })}
      </Grid>

      <Spacer size="lg" />

      <CarouselControls
        total={articles.length}
        activeIndex={activeIndex}
        onPrev={handlePrev}
        onNext={handleNext}
        onSelect={setActiveIndex}
        prevLabel="مقاله قبلی"
        nextLabel="مقاله بعدی"
      />
    </div>
  );
}

export default ArticlesCarousel;
