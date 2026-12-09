"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Form, useForm, Field as FormischField, type SubmitHandler } from "@formisch/react";

import Flex from "@/shared/ui/flex";
import Spacer from "@/shared/ui/spacer";
import { Input } from "@/shared/ui/input";
import { toast } from "@/shared/ui/toast";
import { Button } from "@/shared/ui/button";
import LinkButton from "@/shared/ui/link-button";
import { createLogger } from "@/services/logging/logging";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/shared/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";
import { ProductFormSchema } from "../shop.schemas";
import { createProduct } from "../functions/shop.admin-create-product.function";
import { updateProduct } from "../functions/shop.admin-update-product.function";
import type { ProductDTO, ShopCurrency } from "../shop.types";

const CURRENCY_ITEMS: Record<ShopCurrency, string> = {
  IRT: "IRT (Toman)",
  IRR: "IRR (Rial)",
};

const AVAILABILITY_ITEMS: Record<"active" | "inactive", string> = {
  active: "Active (Visible in shop)",
  inactive: "Inactive (Hidden)",
};

type ProductFormProps = {
  mode: "create" | "edit";
  initialProduct?: ProductDTO;
  currentUserId: string;
};

function ProductForm({ mode, initialProduct, currentUserId }: ProductFormProps) {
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
          title: isEdit ? "Update failed" : "Creation failed",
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
        title: isEdit ? "Product updated" : "Product created",
        description: result.message,
        type: "success",
      });

      router.push("/admin/products");
      router.refresh();
    } catch (error) {
      log.error("Admin product form threw an unexpected error", error, { mode });
      toast.add({
        title: "Something went wrong",
        description: isEdit ? "Could not update the product." : "Could not create the product.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form of={form} onSubmit={handleSubmit}>
      <Flex direction="col" gap="md">
        <FormischField of={form} path={["title"]}>
          {(field) => (
            <Field data-invalid={field.errors !== null}>
              <FieldLabel htmlFor="title">Title</FieldLabel>
              <Input
                id="title"
                type="text"
                placeholder="Starter Pack"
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
              <FieldLabel htmlFor="description">Description</FieldLabel>
              <textarea
                id="description"
                rows={3}
                placeholder="Short description of this product..."
                disabled={loading}
                value={field.input ?? ""}
                aria-invalid={field.errors !== null}
                onChange={(event) => field.onChange(event.target.value)}
                onBlur={field.props.onBlur}
                name={field.props.name}
                className="bg-input/50 placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20 w-full min-w-0 rounded-2xl border border-transparent px-3 py-2 text-sm transition-[color,box-shadow] duration-200 outline-none focus-visible:ring-3 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:ring-3"
              />
              {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
            </Field>
          )}
        </FormischField>

        <FormischField of={form} path={["price"]}>
          {(field) => (
            <Field data-invalid={field.errors !== null}>
              <FieldLabel htmlFor="price">Price</FieldLabel>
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
                Minimum 1,000 IRT or 10,000 IRR for ZarinPal payments.
              </FieldDescription>
              {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
            </Field>
          )}
        </FormischField>

        <FormischField of={form} path={["currency"]}>
          {(field) => (
            <Field data-invalid={field.errors !== null}>
              <FieldLabel htmlFor="currency">Currency</FieldLabel>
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
                  <SelectValue placeholder="Select currency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="IRT">IRT (Toman)</SelectItem>
                  <SelectItem value="IRR">IRR (Rial)</SelectItem>
                </SelectContent>
              </Select>
              {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
            </Field>
          )}
        </FormischField>

        <FormischField of={form} path={["isActive"]}>
          {(field) => (
            <Field data-invalid={field.errors !== null}>
              <FieldLabel htmlFor="isActive">Availability</FieldLabel>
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
                  <SelectValue placeholder="Select availability" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active (Visible in shop)</SelectItem>
                  <SelectItem value="inactive">Inactive (Hidden)</SelectItem>
                </SelectContent>
              </Select>
              {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
            </Field>
          )}
        </FormischField>
      </Flex>

      <Spacer />

      <Flex alignItems="center" justifyBetween="end">
        <LinkButton href="/admin/products" variant="outline">
          Cancel
        </LinkButton>

        <Button type="submit" disabled={loading}>
          {loading
            ? isEdit
              ? "Saving..."
              : "Creating..."
            : isEdit
              ? "Save Changes"
              : "Create Product"}
        </Button>
      </Flex>
    </Form>
  );
}

export default ProductForm;
