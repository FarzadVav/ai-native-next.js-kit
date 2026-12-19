"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Form, useForm, Field as FormischField, type SubmitHandler } from "@formisch/react";

import Flex from "@/shared/ui/flex";
import Grid from "@/shared/ui/grid";
import Spacer from "@/shared/ui/spacer";
import { Input } from "@/shared/ui/input";
import { toast } from "@/shared/ui/toast";
import { Button } from "@/shared/ui/button";
import { Textarea } from "@/shared/ui/textarea";
import { createLogger } from "@/services/logging/logging";
import { Field, FieldError, FieldLabel } from "@/shared/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";
import {
  createAdminFeature,
  updateAdminFeature,
} from "@/features/admin/functions/admin.settings.function";
import { SiteFeatureFormSchema } from "../settings.schemas";
import { SITE_FEATURE_ICON_LABELS } from "../settings.helpers";
import {
  SITE_FEATURE_ICON_KEYS,
  type SiteFeatureDTO,
  type SiteFeatureIconKey,
} from "../settings.types";

const DISPLAY_STYLE_ITEMS = {
  featured: "کارت ویژه (بالا)",
  standard: "کارت استاندارد",
} as const;

type SiteFeatureFormProps = {
  mode: "create" | "edit";
  initialFeature?: SiteFeatureDTO;
  currentUserId: string;
  onSuccess: () => void;
  onCancel: () => void;
};

function SiteFeatureForm({
  mode,
  initialFeature,
  currentUserId,
  onSuccess,
  onCancel,
}: SiteFeatureFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const isEdit = mode === "edit" && Boolean(initialFeature);

  const form = useForm({
    schema: SiteFeatureFormSchema,
    initialInput: {
      icon: initialFeature?.icon ?? ("zap" as SiteFeatureIconKey),
      title: initialFeature?.title ?? "",
      description: initialFeature?.description ?? "",
      badge: initialFeature?.badge ?? "",
      isFeatured: initialFeature?.isFeatured ?? false,
      sortOrder: initialFeature?.sortOrder ?? 0,
    },
  });

  const handleSubmit: SubmitHandler<typeof SiteFeatureFormSchema> = async (output) => {
    const log = createLogger("settings", currentUserId);
    setLoading(true);

    try {
      const result =
        isEdit && initialFeature
          ? await updateAdminFeature({
              id: initialFeature.id,
              icon: output.icon,
              title: output.title,
              description: output.description,
              badge: output.badge,
              isFeatured: output.isFeatured,
              sortOrder: output.sortOrder,
            })
          : await createAdminFeature({
              icon: output.icon,
              title: output.title,
              description: output.description,
              badge: output.badge,
              isFeatured: output.isFeatured,
              sortOrder: output.sortOrder,
            });

      if (!result.success) {
        log.warn("Admin feature form failed", { mode, reason: result.message });
        toast.add({
          title: "عملیات ناموفق بود",
          description: result.message,
          type: "error",
        });
        return;
      }

      toast.add({
        title: isEdit ? "ویژگی ویرایش شد" : "ویژگی اضافه شد",
        description: result.message,
        type: "success",
      });
      onSuccess();
      router.refresh();
    } catch (error) {
      log.error("Admin feature form threw an unexpected error", error, { mode });
      toast.add({
        title: "خطا",
        description: "امکان ذخیره ویژگی وجود نداشت.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form of={form} onSubmit={handleSubmit}>
      <Flex direction="col" gap="md" alignItems="stretch">
        <Grid cols={{ base: 1, mobile: 2 }} gap="md">
          <FormischField of={form} path={["icon"]}>
            {(field) => (
              <Field data-invalid={field.errors !== null}>
                <FieldLabel htmlFor="feature-icon">آیکن</FieldLabel>
                <Select
                  items={SITE_FEATURE_ICON_LABELS}
                  value={field.input ?? "zap"}
                  disabled={loading}
                  onValueChange={(value) => {
                    if ((SITE_FEATURE_ICON_KEYS as readonly string[]).includes(String(value))) {
                      field.onChange(value as SiteFeatureIconKey);
                    }
                  }}
                >
                  <SelectTrigger id="feature-icon" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SITE_FEATURE_ICON_KEYS.map((key) => (
                      <SelectItem key={key} value={key}>
                        {SITE_FEATURE_ICON_LABELS[key]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {field.errors && (
                  <FieldError errors={field.errors.map((message) => ({ message }))} />
                )}
              </Field>
            )}
          </FormischField>

          <FormischField of={form} path={["isFeatured"]}>
            {(field) => (
              <Field>
                <FieldLabel htmlFor="feature-style">نوع نمایش</FieldLabel>
                <Select
                  items={DISPLAY_STYLE_ITEMS}
                  value={field.input ? "featured" : "standard"}
                  disabled={loading}
                  onValueChange={(value) => {
                    if (value === "featured" || value === "standard") {
                      field.onChange(value === "featured");
                    }
                  }}
                >
                  <SelectTrigger id="feature-style" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="featured">کارت ویژه (بالا)</SelectItem>
                    <SelectItem value="standard">کارت استاندارد</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            )}
          </FormischField>
        </Grid>

        <FormischField of={form} path={["title"]}>
          {(field) => (
            <Field data-invalid={field.errors !== null}>
              <FieldLabel htmlFor="feature-title">عنوان ویژگی</FieldLabel>
              <Input
                id="feature-title"
                disabled={loading}
                value={field.input ?? ""}
                aria-invalid={field.errors !== null}
                {...field.props}
              />
              {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
            </Field>
          )}
        </FormischField>

        <FormischField of={form} path={["description"]}>
          {(field) => (
            <Field data-invalid={field.errors !== null}>
              <FieldLabel htmlFor="feature-description">توضیحات</FieldLabel>
              <Textarea
                id="feature-description"
                rows={3}
                disabled={loading}
                value={field.input ?? ""}
                aria-invalid={field.errors !== null}
                name={field.props.name}
                onBlur={field.props.onBlur}
                onChange={(event) => field.onChange(event.currentTarget.value)}
              />
              {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
            </Field>
          )}
        </FormischField>

        <Grid cols={{ base: 1, mobile: 2 }} gap="md">
          <FormischField of={form} path={["badge"]}>
            {(field) => (
              <Field data-invalid={field.errors !== null}>
                <FieldLabel htmlFor="feature-badge">برچسب (اختیاری)</FieldLabel>
                <Input
                  id="feature-badge"
                  placeholder="مثلاً: کمتر از ۲ دقیقه"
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

          <FormischField of={form} path={["sortOrder"]}>
            {(field) => (
              <Field data-invalid={field.errors !== null}>
                <FieldLabel htmlFor="feature-order">ترتیب نمایش</FieldLabel>
                <Input
                  id="feature-order"
                  type="number"
                  min={0}
                  max={9999}
                  disabled={loading}
                  value={field.input ?? 0}
                  aria-invalid={field.errors !== null}
                  name={field.props.name}
                  onBlur={field.props.onBlur}
                  onChange={(event) => {
                    const parsed = Number.parseInt(event.currentTarget.value, 10);
                    field.onChange(Number.isNaN(parsed) ? 0 : parsed);
                  }}
                />
                {field.errors && (
                  <FieldError errors={field.errors.map((message) => ({ message }))} />
                )}
              </Field>
            )}
          </FormischField>
        </Grid>
      </Flex>

      <Spacer />

      <Flex alignItems="center" justifyBetween="end" wrap="wrap" gap="sm">
        <Button type="button" variant="outline" disabled={loading} onClick={onCancel}>
          انصراف
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? "در حال ذخیره..." : isEdit ? "ذخیره تغییرات" : "افزودن ویژگی"}
        </Button>
      </Flex>
    </Form>
  );
}

export default SiteFeatureForm;
