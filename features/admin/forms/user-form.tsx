"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Form, useForm, Field as FormischField, type SubmitHandler } from "@formisch/react";

import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import Grid from "@/shared/ui/grid";
import Spacer from "@/shared/ui/spacer";
import { Input } from "@/shared/ui/input";
import { toast } from "@/shared/ui/toast";
import { Button } from "@/shared/ui/button";
import LinkButton from "@/shared/ui/link-button";
import { createLogger } from "@/services/logging/logging";
import { AdminUserFormSchema } from "@/features/user/user.schemas";
import { createUser } from "../functions/admin.create-user.function";
import { updateUser } from "../functions/admin.update-user.function";
import type { AdminUserDTO, AdminUserRole } from "@/features/user/user.types";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/shared/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";

const ROLE_ITEMS: Record<AdminUserRole, string> = {
  user: "کاربر",
  admin: "مدیر",
};

type UserFormProps = {
  mode: "create" | "edit";
  initialUser?: AdminUserDTO;
  currentUserId: string;
  defaultRole?: AdminUserRole;
  lockRole?: boolean;
  redirectTo?: string;
  onSuccess?: () => void;
  onCancel?: () => void;
  className?: string;
};

function UserForm({
  mode,
  initialUser,
  currentUserId,
  defaultRole = "user",
  lockRole = false,
  redirectTo = "/admin/users",
  onSuccess,
  onCancel,
  className,
}: UserFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const isEdit = mode === "edit" && Boolean(initialUser);
  const isSelf = isEdit && initialUser?.id === currentUserId;

  const form = useForm({
    schema: AdminUserFormSchema,
    initialInput: {
      name: initialUser?.name ?? "",
      phoneNumber: initialUser?.phoneNumber ?? "",
      email: initialUser?.email ?? "",
      firstName: initialUser?.firstName ?? "",
      lastName: initialUser?.lastName ?? "",
      nationalCode: initialUser?.nationalCode ?? "",
      role: initialUser?.role ?? defaultRole,
    },
  });

  const handleSubmit: SubmitHandler<typeof AdminUserFormSchema> = async (output) => {
    const log = createLogger("admin", currentUserId);
    setLoading(true);

    try {
      const result =
        isEdit && initialUser
          ? await updateUser({
              id: initialUser.id,
              name: output.name,
              phoneNumber: output.phoneNumber,
              email: output.email,
              firstName: output.firstName,
              lastName: output.lastName,
              nationalCode: output.nationalCode,
              role: output.role,
            })
          : await createUser({
              name: output.name,
              phoneNumber: output.phoneNumber,
              email: output.email,
              firstName: output.firstName,
              lastName: output.lastName,
              nationalCode: output.nationalCode,
              role: output.role,
            });

      if (!result.success) {
        log.warn("Admin user form submission failed", { mode, reason: result.message });
        toast.add({
          title: isEdit ? "ویرایش ناموفق بود" : "ایجاد ناموفق بود",
          description: result.message,
          type: "error",
        });
        return;
      }

      log.info("Admin user form submission succeeded", { mode, targetUserId: result.data?.id });
      toast.add({
        title: isEdit ? "کاربر ویرایش شد" : "کاربر ایجاد شد",
        description: result.message,
        type: "success",
      });

      if (onSuccess) {
        onSuccess();
      } else {
        router.push(redirectTo);
      }
      router.refresh();
    } catch (error) {
      log.error("Admin user form threw an unexpected error", error, { mode });
      toast.add({
        title: "خطا",
        description: isEdit ? "امکان ویرایش کاربر وجود نداشت." : "امکان ایجاد کاربر وجود نداشت.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form of={form} onSubmit={handleSubmit} className={className}>
      <Flex direction="col" gap="md" alignItems="stretch">
        <FormischField of={form} path={["name"]}>
          {(field) => (
            <Field data-invalid={field.errors !== null}>
              <FieldLabel htmlFor="name">نام نمایشی</FieldLabel>
              <Input
                id="name"
                type="text"
                placeholder="مثلاً علی محمدی"
                disabled={loading}
                value={field.input ?? ""}
                aria-invalid={field.errors !== null}
                {...field.props}
              />
              {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
            </Field>
          )}
        </FormischField>

        <Grid cols={{ base: 1, mobile: 2 }} gap="md">
          <FormischField of={form} path={["firstName"]}>
            {(field) => (
              <Field data-invalid={field.errors !== null}>
                <FieldLabel htmlFor="firstName">نام (اختیاری)</FieldLabel>
                <Input
                  id="firstName"
                  type="text"
                  placeholder="علی"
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

          <FormischField of={form} path={["lastName"]}>
            {(field) => (
              <Field data-invalid={field.errors !== null}>
                <FieldLabel htmlFor="lastName">نام خانوادگی (اختیاری)</FieldLabel>
                <Input
                  id="lastName"
                  type="text"
                  placeholder="محمدی"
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
        </Grid>

        <Grid cols={{ base: 1, mobile: 2 }} gap="md">
          <FormischField of={form} path={["phoneNumber"]}>
            {(field) => (
              <Field data-invalid={field.errors !== null}>
                <FieldLabel htmlFor="phoneNumber">شماره موبایل</FieldLabel>
                <Input
                  id="phoneNumber"
                  type="tel"
                  dir="ltr"
                  autoComplete="tel"
                  placeholder="09*********"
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

          <FormischField of={form} path={["nationalCode"]}>
            {(field) => (
              <Field data-invalid={field.errors !== null}>
                <FieldLabel htmlFor="nationalCode">کد ملی (اختیاری)</FieldLabel>
                <Input
                  id="nationalCode"
                  type="text"
                  dir="ltr"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="۱۰ رقم بدون خط تیره"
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
        </Grid>

        <FormischField of={form} path={["email"]}>
          {(field) => (
            <Field data-invalid={field.errors !== null}>
              <FieldLabel htmlFor="email">ایمیل (اختیاری)</FieldLabel>
              <Input
                id="email"
                type="email"
                dir="ltr"
                autoComplete="email"
                placeholder="09*********@users.example.com"
                disabled={loading}
                value={field.input ?? ""}
                aria-invalid={field.errors !== null}
                {...field.props}
              />
              <FieldDescription>
                در صورت خالی گذاشتن، یک ایمیل پیش‌فرض از شماره موبایل ساخته می‌شود.
              </FieldDescription>
              {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
            </Field>
          )}
        </FormischField>

        <FormischField of={form} path={["role"]}>
          {(field) => (
            <Field data-invalid={field.errors !== null}>
              <FieldLabel htmlFor="role">نقش کاربری</FieldLabel>
              <Select
                items={ROLE_ITEMS}
                value={field.input ?? defaultRole}
                disabled={loading || isSelf || lockRole}
                onValueChange={(value) => {
                  if (value === "user" || value === "admin") {
                    field.onChange(value);
                  }
                }}
              >
                <SelectTrigger id="role" className="w-full" aria-invalid={field.errors !== null}>
                  <SelectValue placeholder="انتخاب نقش" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="user">کاربر</SelectItem>
                  <SelectItem value="admin">مدیر</SelectItem>
                </SelectContent>
              </Select>
              {isSelf && (
                <Text variant="sub-text">
                  امکان تغییر نقش مدیریت حساب کاربری خودتان وجود ندارد.
                </Text>
              )}
              {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
            </Field>
          )}
        </FormischField>
      </Flex>

      <Spacer />

      <Flex alignItems="center" justifyBetween="end" wrap="wrap" gap="sm">
        {onCancel ? (
          <Button type="button" variant="outline" disabled={loading} onClick={onCancel}>
            انصراف
          </Button>
        ) : (
          <LinkButton href={redirectTo} variant="outline">
            انصراف
          </LinkButton>
        )}

        <Button type="submit" disabled={loading}>
          {loading
            ? isEdit
              ? "در حال ذخیره..."
              : "در حال ایجاد..."
            : isEdit
              ? "ذخیره تغییرات"
              : "ایجاد کاربر"}
        </Button>
      </Flex>
    </Form>
  );
}

export default UserForm;
