"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { SearchIcon, XIcon } from "lucide-react";

import Flex from "@/shared/ui/flex";
import Container from "@/shared/ui/container";
import { Input } from "@/shared/ui/input";
import { Button } from "@/shared/ui/button";
import { Card, CardContent } from "@/shared/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";
import { ARTICLE_SORT_LABELS } from "../articles.helpers";
import type { ArticleSortOption } from "../articles.types";

const SORT_OPTIONS: ArticleSortOption[] = ["newest", "oldest", "title", "read_time"];

type ArticlesSearchBarProps = {
  initialQuery: string;
  initialSort: ArticleSortOption;
  initialCategory: string;
  categories: string[];
};

function ArticlesSearchBar({
  initialQuery,
  initialSort,
  initialCategory,
  categories,
}: ArticlesSearchBarProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [query, setQuery] = useState(initialQuery);
  const [sort, setSort] = useState<ArticleSortOption>(initialSort);
  const [category, setCategory] = useState(initialCategory || "all");

  const categoryItems: Record<string, string> = {
    all: "همه دسته‌بندی‌ها",
    ...Object.fromEntries(categories.map((item) => [item, item])),
  };

  const navigateWithFilters = (next: { q: string; sort: ArticleSortOption; category: string }) => {
    const params = new URLSearchParams();
    if (next.q.trim().length > 0) {
      params.set("q", next.q.trim());
    }
    if (next.sort !== "newest") {
      params.set("sort", next.sort);
    }
    if (next.category && next.category !== "all") {
      params.set("category", next.category);
    }

    const search = params.toString();
    startTransition(() => {
      router.push(search ? `/articles?${search}` : "/articles");
    });
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    navigateWithFilters({ q: query, sort, category });
  };

  const handleReset = () => {
    setQuery("");
    setSort("newest");
    setCategory("all");
    navigateWithFilters({ q: "", sort: "newest", category: "all" });
  };

  const hasActiveFilters = query.trim().length > 0 || sort !== "newest" || category !== "all";

  return (
    <Card>
      <CardContent>
        <form onSubmit={handleSubmit}>
          <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="md">
            <Container className="mobile:min-w-60 mobile:flex-1 relative w-full min-w-0">
              <SearchIcon
                className="text-muted-foreground pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.currentTarget.value)}
                placeholder="جستجو در عنوان، خلاصه یا متن مقالات..."
                className="ps-9"
                disabled={isPending}
                aria-label="جستجوی مقالات"
              />
            </Container>

            <Flex alignItems="center" wrap="wrap" gap="sm" className="mobile:w-auto w-full">
              {categories.length > 0 ? (
                <Select
                  items={categoryItems}
                  value={category}
                  disabled={isPending}
                  onValueChange={(value) => {
                    const nextCategory = typeof value === "string" ? value : "all";
                    setCategory(nextCategory);
                    navigateWithFilters({ q: query, sort, category: nextCategory });
                  }}
                >
                  <SelectTrigger
                    className="mobile:w-auto mobile:min-w-44 w-full min-w-0"
                    aria-label="فیلتر دسته‌بندی"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">همه دسته‌بندی‌ها</SelectItem>
                    {categories.map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : null}

              <Select
                items={ARTICLE_SORT_LABELS}
                value={sort}
                disabled={isPending}
                onValueChange={(value) => {
                  if (SORT_OPTIONS.includes(value as ArticleSortOption)) {
                    const nextSort = value as ArticleSortOption;
                    setSort(nextSort);
                    navigateWithFilters({ q: query, sort: nextSort, category });
                  }
                }}
              >
                <SelectTrigger
                  className="mobile:w-auto mobile:min-w-48 w-full min-w-0"
                  aria-label="مرتب‌سازی مقالات"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SORT_OPTIONS.map((option) => (
                    <SelectItem key={option} value={option}>
                      {ARTICLE_SORT_LABELS[option]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button type="submit" disabled={isPending} className="mobile:w-auto w-full">
                {isPending ? "در حال جستجو..." : "جستجو"}
              </Button>

              {hasActiveFilters ? (
                <Button
                  type="button"
                  variant="ghost"
                  disabled={isPending}
                  onClick={handleReset}
                  className="mobile:w-auto w-full"
                >
                  <XIcon className="size-4" aria-hidden="true" />
                  پاک کردن
                </Button>
              ) : null}
            </Flex>
          </Flex>
        </form>
      </CardContent>
    </Card>
  );
}

export default ArticlesSearchBar;
