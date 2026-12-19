"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ExternalLinkIcon } from "lucide-react";

import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import { Card } from "@/shared/ui/card";
import { Badge } from "@/shared/ui/badge";
import { toast } from "@/shared/ui/toast";
import { Button } from "@/shared/ui/button";
import LinkButton from "@/shared/ui/link-button";
import { createLogger } from "@/services/logging/logging";
import ConfirmDialog from "@/features/admin/widgets/confirm-dialog";
import { deleteAdminArticle } from "@/features/admin/functions/admin.articles.function";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/table";
import { ARTICLE_STATUS_META, formatReadTime } from "../articles.helpers";
import type { ArticleListItemDTO } from "../articles.types";

const DATE_FORMATTER = new Intl.DateTimeFormat("fa-IR", {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

type AdminArticlesTableProps = {
  articles: ArticleListItemDTO[];
  currentUserId: string;
};

function AdminArticlesTable({ articles, currentUserId }: AdminArticlesTableProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [articleToDelete, setArticleToDelete] = useState<ArticleListItemDTO | null>(null);

  const handleConfirmDelete = async () => {
    if (!articleToDelete) {
      return;
    }

    const log = createLogger("articles", currentUserId);
    setLoading(true);

    try {
      const result = await deleteAdminArticle(articleToDelete.id);

      if (!result.success) {
        log.warn("Client delete article failed", {
          articleId: articleToDelete.id,
          reason: result.message,
        });
        toast.add({
          title: "حذف مقاله ناموفق بود",
          description: result.message,
          type: "error",
        });
        return;
      }

      toast.add({
        title: "مقاله حذف شد",
        description: result.message,
        type: "success",
      });
      setArticleToDelete(null);
      router.refresh();
    } catch (error) {
      log.error("Client delete article threw an unexpected error", error, {
        articleId: articleToDelete.id,
      });
      toast.add({
        title: "خطا",
        description: "امکان حذف مقاله وجود نداشت.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Flex direction="col" gap="md" alignItems="stretch">
      <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="md">
        <Flex direction="col" gap="sm">
          <Text variant="title">مقالات</Text>
          <Text variant="sub-text">{articles.length} مقاله ثبت‌شده</Text>
        </Flex>

        <LinkButton href="/admin/articles/new">انتشار مقاله جدید</LinkButton>
      </Flex>

      <Card className="w-full py-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>عنوان</TableHead>
              <TableHead>دسته‌بندی</TableHead>
              <TableHead>وضعیت</TableHead>
              <TableHead>زمان مطالعه</TableHead>
              <TableHead>تاریخ انتشار</TableHead>
              <TableHead className="text-end">عملیات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {articles.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-muted-foreground py-8 text-center">
                  مقاله‌ای ثبت نشده است.
                </TableCell>
              </TableRow>
            ) : (
              articles.map((article) => {
                const statusMeta = article.isPublished
                  ? ARTICLE_STATUS_META.published
                  : ARTICLE_STATUS_META.draft;
                const displayDate = article.publishedAt ?? article.createdAt;

                return (
                  <TableRow key={article.id}>
                    <TableCell className="font-medium">
                      <Flex direction="col" gap="none">
                        <Text>{article.title}</Text>
                        <Text variant="sub-text" dir="ltr">
                          /articles/{article.slug}
                        </Text>
                      </Flex>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{article.category}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={statusMeta.badgeClassName}>
                        {statusMeta.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatReadTime(article.readTimeMinutes)}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {DATE_FORMATTER.format(new Date(displayDate))}
                    </TableCell>
                    <TableCell className="text-end">
                      <Flex justifyBetween="end" alignItems="center" gap="sm">
                        {article.isPublished ? (
                          <LinkButton
                            href={`/articles/${encodeURIComponent(article.slug)}`}
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`مشاهده ${article.title}`}
                          >
                            <ExternalLinkIcon className="size-4" aria-hidden="true" />
                          </LinkButton>
                        ) : null}
                        <LinkButton
                          href={`/admin/articles/new?editId=${encodeURIComponent(article.id)}`}
                          variant="outline"
                          size="sm"
                        >
                          ویرایش
                        </LinkButton>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          disabled={loading}
                          onClick={() => setArticleToDelete(article)}
                        >
                          حذف
                        </Button>
                      </Flex>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </Card>

      <ConfirmDialog
        open={articleToDelete !== null}
        onOpenChange={(open) => {
          if (!open) {
            setArticleToDelete(null);
          }
        }}
        title="مقاله حذف شود؟"
        description={
          articleToDelete
            ? `آیا از حذف مقاله «${articleToDelete.title}» مطمئن هستید؟ این عملیات قابل بازگشت نیست.`
            : ""
        }
        confirmLabel="حذف"
        pendingLabel="در حال حذف..."
        confirmVariant="destructive"
        loading={loading}
        onConfirm={handleConfirmDelete}
      />
    </Flex>
  );
}

export default AdminArticlesTable;
