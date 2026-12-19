"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Form, useForm, Field as FormischField, type SubmitHandler } from "@formisch/react";

import Flex from "@/shared/ui/flex";
import Spacer from "@/shared/ui/spacer";
import { Input } from "@/shared/ui/input";
import { Textarea } from "@/shared/ui/textarea";
import { toast } from "@/shared/ui/toast";
import { Button } from "@/shared/ui/button";
import LinkButton from "@/shared/ui/link-button";
import { createLogger } from "@/services/logging/logging";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/shared/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";
import { ProductFormSchema } from "../shop.schemas";
import { createProduct } from "@/features/admin/functions/admin.create-product.function";
import { updateProduct } from "@/features/admin/functions/admin.update-product.function";
import type { ProductDTO, ShopCurrency } from "../shop.types";

const CURRENCY_ITEMS: Record<ShopCurrency, string> = {
  IRT: "تومان (IRT)",
  IRR: "ریال (IRR)",
};

const AVAILABILITY_ITEMS: Record<"active" | "inactive", string> = {
  active: "فعال (نمایش در فروشگاه)",
  inactive: "غیرفعال (مخفی)",
};

type ProductFormProps = {
  mode: "create" | "edit";
  initialProduct?: ProductDTO;
  currentUserId: string;
  className?: string;
};

function ProductForm({ mode, initialProduct, currentUserId, className }: ProductFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const isEdit = mode === "edit" && Boolean(initialProduct);

  const form = useForm({
    schema: ProductFormSchema,
    initialInput: {
      title: initialProduct?.title ?? "",
      description: initialProduct?.description ?? "",
      price: initialProduct?.price ?? 50000,
      currency: initialProduct?.currency ?? ("IRT" as ShopCurrency),
      isActive: initialProduct?.isActive ?? true,
    },
  });

  const handleSubmit: SubmitHandler<typeof ProductFormSchema> = async (output) => {
    const log = createLogger("shop", currentUserId);
    setLoading(true);

    try {
      const result =
        isEdit && initialProduct
          ? await updateProduct({
              id: initialProduct.id,
              title: output.title,
              description: output.description,
              price: output.price,
              currency: output.currency,
              isActive: output.isActive,
            })
          : await createProduct({
              title: output.title,
              description: output.description,
              price: output.price,
              currency: output.currency,
              isActive: output.isActive,
            });

      if (!result.success) {
        log.warn("Admin product form submission failed", { mode, reason: result.message });
        toast.add({
          title: isEdit ? "ویرایش ناموفق بود" : "ایجاد ناموفق بود",
          description: result.message,
          type: "error",
        });
        return;
      }

      log.info("Admin product form submission succeeded", {
        mode,
        productId: result.data?.id,
      });
      toast.add({
        title: isEdit ? "محصول ویرایش شد" : "محصول ایجاد شد",
        description: result.message,
        type: "success",
      });

      router.push("/admin/products");
      router.refresh();
    } catch (error) {
      log.error("Admin product form threw an unexpected error", error, { mode });
      toast.add({
        title: "خطا",
        description: isEdit ? "امکان ویرایش محصول وجود نداشت." : "امکان ایجاد محصول وجود نداشت.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form of={form} onSubmit={handleSubmit} className={className}>
      <Flex direction="col" gap="md">
        <FormischField of={form} path={["title"]}>
          {(field) => (
            <Field data-invalid={field.errors !== null}>
              <FieldLabel htmlFor="title">عنوان</FieldLabel>
              <Input
                id="title"
                type="text"
                placeholder="بسته پایه"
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
              <FieldLabel htmlFor="description">توضیحات</FieldLabel>
              <Textarea
                id="description"
                rows={3}
                placeholder="توضیح کوتاه درباره این محصول..."
                disabled={loading}
                value={field.input ?? ""}
                aria-invalid={field.errors !== null}
                onChange={(event) => field.onChange(event.target.value)}
                onBlur={field.props.onBlur}
                name={field.props.name}
              />
              {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
            </Field>
          )}
        </FormischField>

        <FormischField of={form} path={["price"]}>
          {(field) => (
            <Field data-invalid={field.errors !== null}>
              <FieldLabel htmlFor="price">قیمت</FieldLabel>
              <Input
                id="price"
                type="number"
                min={1000}
                step={1000}
                disabled={loading}
                value={field.input ?? 0}
                aria-invalid={field.errors !== null}
                name={field.props.name}
                onBlur={field.props.onBlur}
                onChange={(event) => {
                  const parsed = Number(event.target.value);
                  field.onChange(Number.isFinite(parsed) ? parsed : 0);
                }}
              />
              <FieldDescription>
                حداقل مبلغ برای پرداخت زرین‌پال ۱,۰۰۰ تومان یا ۱۰,۰۰۰ ریال است.
              </FieldDescription>
              {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
            </Field>
          )}
        </FormischField>

        <FormischField of={form} path={["currency"]}>
          {(field) => (
            <Field data-invalid={field.errors !== null}>
              <FieldLabel htmlFor="currency">واحد پول</FieldLabel>
              <Select
                items={CURRENCY_ITEMS}
                value={field.input ?? "IRT"}
                disabled={loading}
                onValueChange={(value) => {
                  if (value === "IRT" || value === "IRR") {
                    field.onChange(value);
                  }
                }}
              >
                <SelectTrigger
                  id="currency"
                  className="w-full"
                  aria-invalid={field.errors !== null}
                >
                  <SelectValue placeholder="انتخاب واحد پول" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="IRT">تومان (IRT)</SelectItem>
                  <SelectItem value="IRR">ریال (IRR)</SelectItem>
                </SelectContent>
              </Select>
              {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
            </Field>
          )}
        </FormischField>

        <FormischField of={form} path={["isActive"]}>
          {(field) => (
            <Field data-invalid={field.errors !== null}>
              <FieldLabel htmlFor="isActive">وضعیت نمایش</FieldLabel>
              <Select
                items={AVAILABILITY_ITEMS}
                value={field.input ? "active" : "inactive"}
                disabled={loading}
                onValueChange={(value) => {
                  if (value === "active" || value === "inactive") {
                    field.onChange(value === "active");
                  }
                }}
              >
                <SelectTrigger
                  id="isActive"
                  className="w-full"
                  aria-invalid={field.errors !== null}
                >
                  <SelectValue placeholder="انتخاب وضعیت نمایش" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">فعال (نمایش در فروشگاه)</SelectItem>
                  <SelectItem value="inactive">غیرفعال (مخفی)</SelectItem>
                </SelectContent>
              </Select>
              {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
            </Field>
          )}
        </FormischField>
      </Flex>

      <Spacer />

      <Flex alignItems="center" justifyBetween="end" wrap="wrap" gap="sm">
        <LinkButton href="/admin/products" variant="outline">
          انصراف
        </LinkButton>

        <Button type="submit" disabled={loading}>
          {loading
            ? isEdit
              ? "در حال ذخیره..."
              : "در حال ایجاد..."
            : isEdit
              ? "ذخیره تغییرات"
              : "ایجاد محصول"}
        </Button>
      </Flex>
    </Form>
  );
}

export default ProductForm;
