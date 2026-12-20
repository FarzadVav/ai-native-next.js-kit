"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2Icon, UploadCloudIcon } from "lucide-react";
import { Form, useForm, Field as FormischField, type SubmitHandler } from "@formisch/react";

import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import Grid from "@/shared/ui/grid";
import Spacer from "@/shared/ui/spacer";
import Container from "@/shared/ui/container";
import { Input } from "@/shared/ui/input";
import { toast } from "@/shared/ui/toast";
import { Button } from "@/shared/ui/button";
import { Textarea } from "@/shared/ui/textarea";
import LinkButton from "@/shared/ui/link-button";
import { createLogger } from "@/services/logging/logging";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/shared/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";
import {
  createAdminArticle,
  updateAdminArticle,
} from "@/features/admin/functions/admin.articles.function";
import { ArticleFormSchema } from "../articles.schemas";
import { normalizeArticleSlug } from "../articles.helpers";
import type { ArticleDTO } from "../articles.types";
import RichTextEditor from "./rich-text-editor";

const PUBLISH_STATUS_ITEMS: Record<"published" | "draft", string> = {
  published: "منتشرشده",
  draft: "پیش‌نویس",
};

type ArticleFormProps = {
  mode: "create" | "edit";
  initialArticle?: ArticleDTO;
  currentUserId: string;
};

function ArticleForm({ mode, initialArticle, currentUserId }: ArticleFormProps) {
  const router = useRouter();
  const coverFileInputRef = useRef<HTMLInputElement | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);

  const isEdit = mode === "edit" && Boolean(initialArticle);

  const form = useForm({
    schema: ArticleFormSchema,
    initialInput: {
      title: initialArticle?.title ?? "",
      slug: initialArticle?.slug ?? "",
      imageUrl: initialArticle?.imageUrl ?? "",
      excerpt: initialArticle?.excerpt ?? "",
      category: initialArticle?.category ?? "آموزش پایه",
      readTimeMinutes: initialArticle?.readTimeMinutes ?? 4,
      content: initialArticle?.content ?? "",
      isPublished: initialArticle?.isPublished ?? true,
    },
  });

  const handleSubmit: SubmitHandler<typeof ArticleFormSchema> = async (output) => {
    const log = createLogger("articles", currentUserId);
    setLoading(true);

    try {
      const result =
        isEdit && initialArticle
          ? await updateAdminArticle({
              id: initialArticle.id,
              title: output.title,
              slug: output.slug,
              imageUrl: output.imageUrl,
              excerpt: output.excerpt,
              category: output.category,
              readTimeMinutes: output.readTimeMinutes,
              content: output.content,
              isPublished: output.isPublished,
            })
          : await createAdminArticle({
              title: output.title,
              slug: output.slug,
              imageUrl: output.imageUrl,
              excerpt: output.excerpt,
              category: output.category,
              readTimeMinutes: output.readTimeMinutes,
              content: output.content,
              isPublished: output.isPublished,
            });

      if (!result.success) {
        log.warn("Admin article form submission failed", { mode, reason: result.message });
        toast.add({
          title: isEdit ? "ویرایش ناموفق بود" : "ثبت مقاله ناموفق بود",
          description: result.message,
          type: "error",
        });
        return;
      }

      log.info("Admin article form submission succeeded", {
        mode,
        articleId: result.data?.id,
      });
      toast.add({
        title: isEdit ? "مقاله ویرایش شد" : "مقاله ثبت شد",
        description: result.message,
        type: "success",
      });

      router.push("/admin/articles");
      router.refresh();
    } catch (error) {
      log.error("Admin article form threw an unexpected error", error, { mode });
      toast.add({
        title: "خطا",
        description: isEdit ? "امکان ویرایش مقاله وجود نداشت." : "امکان ثبت مقاله وجود نداشت.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const uploadCoverImage = async (file: File, onUrlChange: (url: string) => void) => {
    setUploadingCover(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/uploads/articles", {
        method: "POST",
        body: formData,
      });

      const payload = (await response.json()) as {
        success?: boolean;
        message?: string;
        data?: { url?: string };
      };

      if (!response.ok || !payload.success || !payload.data?.url) {
        toast.add({
          title: "آپلود تصویر ناموفق بود",
          description: payload.message ?? "امکان آپلود تصویر شاخص وجود نداشت.",
          type: "error",
        });
        return;
      }

      onUrlChange(payload.data.url);
      toast.add({
        title: "تصویر آپلود شد",
        description: "تصویر شاخص با موفقیت روی سرور ذخیره شد.",
        type: "success",
      });
    } catch {
      toast.add({
        title: "خطا در آپلود تصویر",
        description: "لطفاً دوباره تلاش کنید.",
        type: "error",
      });
    } finally {
      setUploadingCover(false);
    }
  };

  return (
    <Form of={form} onSubmit={handleSubmit}>
      <Flex direction="col" gap="lg" alignItems="stretch">
        <Grid cols={{ base: 1, tablet: 2 }} gap="md">
          <FormischField of={form} path={["title"]}>
            {(field) => (
              <Field data-invalid={field.errors !== null}>
                <FieldLabel htmlFor="article-title">عنوان مقاله</FieldLabel>
                <Input
                  id="article-title"
                  type="text"
                  placeholder="مثلاً: راهنمای کامل خرید استارز تلگرام"
                  disabled={loading}
                  value={field.input ?? ""}
                  aria-invalid={field.errors !== null}
                  {...field.props}
                />
                {field.errors && (
                  <FieldError errors={field.errors.map((message) => ({ message }))} />
                )}
              </Field>
            )}
          </FormischField>

          <FormischField of={form} path={["slug"]}>
            {(field) => (
              <Field data-invalid={field.errors !== null}>
                <FieldLabel htmlFor="article-slug">اسلاگ (نشانی URL)</FieldLabel>
                <Input
                  id="article-slug"
                  type="text"
                  dir="ltr"
                  placeholder="what-is-telegram-stars"
                  disabled={loading}
                  value={field.input ?? ""}
                  aria-invalid={field.errors !== null}
                  onChange={(event) => field.onChange(event.currentTarget.value)}
                  onBlur={() => {
                    if (field.input && field.input.trim().length > 0) {
                      field.onChange(normalizeArticleSlug(field.input));
                    }
                    field.props.onBlur();
                  }}
                  name={field.props.name}
                />
                <FieldDescription>
                  اختیاری — اگر خالی باشد به صورت خودکار از عنوان ساخته می‌شود.
                </FieldDescription>
                {field.errors && (
                  <FieldError errors={field.errors.map((message) => ({ message }))} />
                )}
              </Field>
            )}
          </FormischField>
        </Grid>

        <Grid cols={{ base: 1, tablet: 3 }} gap="md">
          <FormischField of={form} path={["category"]}>
            {(field) => (
              <Field data-invalid={field.errors !== null}>
                <FieldLabel htmlFor="article-category">دسته‌بندی</FieldLabel>
                <Input
                  id="article-category"
                  type="text"
                  placeholder="آموزش پایه"
                  disabled={loading}
                  value={field.input ?? ""}
                  aria-invalid={field.errors !== null}
                  {...field.props}
                />
                {field.errors && (
                  <FieldError errors={field.errors.map((message) => ({ message }))} />
                )}
              </Field>
            )}
          </FormischField>

          <FormischField of={form} path={["readTimeMinutes"]}>
            {(field) => (
              <Field data-invalid={field.errors !== null}>
                <FieldLabel htmlFor="article-read-time">زمان مطالعه (دقیقه)</FieldLabel>
                <Input
                  id="article-read-time"
                  type="number"
                  min={1}
                  max={120}
                  disabled={loading}
                  value={field.input ?? 4}
                  aria-invalid={field.errors !== null}
                  name={field.props.name}
                  onBlur={field.props.onBlur}
                  onChange={(event) => {
                    const parsed = Number.parseInt(event.currentTarget.value, 10);
                    field.onChange(Number.isNaN(parsed) ? 1 : parsed);
                  }}
                />
                {field.errors && (
                  <FieldError errors={field.errors.map((message) => ({ message }))} />
                )}
              </Field>
            )}
          </FormischField>

          <FormischField of={form} path={["isPublished"]}>
            {(field) => (
              <Field data-invalid={field.errors !== null}>
                <FieldLabel htmlFor="article-status">وضعیت انتشار</FieldLabel>
                <Select
                  items={PUBLISH_STATUS_ITEMS}
                  value={field.input ? "published" : "draft"}
                  disabled={loading}
                  onValueChange={(value) => {
                    if (value === "published" || value === "draft") {
                      field.onChange(value === "published");
                    }
                  }}
                >
                  <SelectTrigger id="article-status" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="published">منتشرشده</SelectItem>
                    <SelectItem value="draft">پیش‌نویس</SelectItem>
                  </SelectContent>
                </Select>
                {field.errors && (
                  <FieldError errors={field.errors.map((message) => ({ message }))} />
                )}
              </Field>
            )}
          </FormischField>
        </Grid>

        <FormischField of={form} path={["imageUrl"]}>
          {(field) => (
            <Field data-invalid={field.errors !== null}>
              <FieldLabel htmlFor="article-image-url">تصویر شاخص مقاله</FieldLabel>
              <Flex alignItems="center" gap="sm" wrap="wrap">
                <Container className="mobile:min-w-60 mobile:flex-1 w-full min-w-0">
                  <Input
                    id="article-image-url"
                    type="text"
                    dir="ltr"
                    placeholder="https://... یا آپلود فایل تصویر"
                    disabled={loading || uploadingCover}
                    value={field.input ?? ""}
                    aria-invalid={field.errors !== null}
                    onChange={(event) => field.onChange(event.currentTarget.value)}
                    onBlur={field.props.onBlur}
                    name={field.props.name}
                  />
                </Container>
                <Button
                  type="button"
                  variant="outline"
                  disabled={loading || uploadingCover}
                  onClick={() => coverFileInputRef.current?.click()}
                >
                  <UploadCloudIcon className="size-4" aria-hidden="true" />
                  {uploadingCover ? "در حال آپلود..." : "آپلود تصویر"}
                </Button>
                {field.input ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={loading || uploadingCover}
                    aria-label="حذف تصویر شاخص"
                    onClick={() => field.onChange("")}
                  >
                    <Trash2Icon className="size-4" aria-hidden="true" />
                  </Button>
                ) : null}
                <input
                  ref={coverFileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="hidden"
                  onChange={async (event) => {
                    const file = event.target.files?.[0];
                    event.target.value = "";
                    if (file) {
                      await uploadCoverImage(file, field.onChange);
                    }
                  }}
                />
              </Flex>
              <FieldDescription>
                می‌توانید فایل JPG/PNG/WebP/GIF تا ۵ مگابایت آپلود کنید یا لینک مستقیم تصویر را وارد
                نمایید.
              </FieldDescription>
              {field.input ? (
                <Container className="border-border bg-card relative mt-2 h-48 w-full max-w-md overflow-hidden rounded-lg border">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={field.input}
                    alt="پیش‌نمایش تصویر شاخص"
                    className="h-full w-full object-cover"
                  />
                </Container>
              ) : null}
              {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
            </Field>
          )}
        </FormischField>

        <FormischField of={form} path={["excerpt"]}>
          {(field) => (
            <Field data-invalid={field.errors !== null}>
              <FieldLabel htmlFor="article-excerpt">خلاصه کوتاه (اختیاری)</FieldLabel>
              <Textarea
                id="article-excerpt"
                rows={3}
                placeholder="خلاصه‌ای کوتاه برای نمایش در کارت مقاله و صفحه اصلی..."
                disabled={loading}
                value={field.input ?? ""}
                aria-invalid={field.errors !== null}
                onChange={(event) => field.onChange(event.currentTarget.value)}
                onBlur={field.props.onBlur}
                name={field.props.name}
              />
              {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
            </Field>
          )}
        </FormischField>

        <FormischField of={form} path={["content"]}>
          {(field) => (
            <Field data-invalid={field.errors !== null}>
              <FieldLabel>محتوای مقاله</FieldLabel>
              <RichTextEditor
                value={field.input ?? ""}
                disabled={loading}
                onChange={field.onChange}
              />
              <Text variant="sub-text">
                تمامی تگ‌های HTML پیش از ذخیره و هنگام نمایش پاک‌سازی امن می‌شوند.
              </Text>
              {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
            </Field>
          )}
        </FormischField>
      </Flex>

      <Spacer />

      <Flex alignItems="center" justifyBetween="end" wrap="wrap" gap="sm">
        <LinkButton href="/admin/articles" variant="outline">
          انصراف
        </LinkButton>

        <Button type="submit" disabled={loading || uploadingCover}>
          {loading
            ? isEdit
              ? "در حال ذخیره..."
              : "در حال انتشار..."
            : isEdit
              ? "ذخیره تغییرات"
              : "ثبت مقاله"}
        </Button>
      </Flex>
    </Form>
  );
}

export default ArticleForm;
