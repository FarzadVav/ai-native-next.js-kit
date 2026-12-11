"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Form, useForm, Field as FormischField, type SubmitHandler } from "@formisch/react";

import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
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
  user: "User",
  admin: "Admin",
};

type UserFormProps = {
  mode: "create" | "edit";
  initialUser?: AdminUserDTO;
  currentUserId: string;
  className?: string;
};

function UserForm({ mode, initialUser, currentUserId, className }: UserFormProps) {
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
      role: initialUser?.role ?? ("user" as AdminUserRole),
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
              role: output.role,
            })
          : await createUser({
              name: output.name,
              phoneNumber: output.phoneNumber,
              email: output.email,
              role: output.role,
            });

      if (!result.success) {
        log.warn("Admin user form submission failed", { mode, reason: result.message });
        toast.add({
          title: isEdit ? "Update failed" : "Creation failed",
          description: result.message,
          type: "error",
        });
        return;
      }

      log.info("Admin user form submission succeeded", { mode, targetUserId: result.data?.id });
      toast.add({
        title: isEdit ? "User updated" : "User created",
        description: result.message,
        type: "success",
      });

      router.push("/admin/users");
      router.refresh();
    } catch (error) {
      log.error("Admin user form threw an unexpected error", error, { mode });
      toast.add({
        title: "Something went wrong",
        description: isEdit ? "Could not update the user." : "Could not create the user.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form of={form} onSubmit={handleSubmit} className={className}>
      <Flex direction="col" gap="md">
        <FormischField of={form} path={["name"]}>
          {(field) => (
            <Field data-invalid={field.errors !== null}>
              <FieldLabel htmlFor="name">Name</FieldLabel>
              <Input
                id="name"
                type="text"
                placeholder="John Doe"
                disabled={loading}
                value={field.input ?? ""}
                aria-invalid={field.errors !== null}
                {...field.props}
              />
              {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
            </Field>
          )}
        </FormischField>

        <FormischField of={form} path={["phoneNumber"]}>
          {(field) => (
            <Field data-invalid={field.errors !== null}>
              <FieldLabel htmlFor="phoneNumber">Phone number</FieldLabel>
              <Input
                id="phoneNumber"
                type="tel"
                autoComplete="tel"
                placeholder="09*********"
                disabled={loading}
                value={field.input ?? ""}
                aria-invalid={field.errors !== null}
                {...field.props}
              />
              {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
            </Field>
          )}
        </FormischField>

        <FormischField of={form} path={["email"]}>
          {(field) => (
            <Field data-invalid={field.errors !== null}>
              <FieldLabel htmlFor="email">Email (optional)</FieldLabel>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="09*********@users.example.com"
                disabled={loading}
                value={field.input ?? ""}
                aria-invalid={field.errors !== null}
                {...field.props}
              />
              <FieldDescription>
                Leave blank to generate a placeholder email from the phone number.
              </FieldDescription>
              {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
            </Field>
          )}
        </FormischField>

        <FormischField of={form} path={["role"]}>
          {(field) => (
            <Field data-invalid={field.errors !== null}>
              <FieldLabel htmlFor="role">Role</FieldLabel>
              <Select
                items={ROLE_ITEMS}
                value={field.input ?? "user"}
                disabled={loading || isSelf}
                onValueChange={(value) => {
                  if (value === "user" || value === "admin") {
                    field.onChange(value);
                  }
                }}
              >
                <SelectTrigger id="role" className="w-full" aria-invalid={field.errors !== null}>
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="user">User</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
              {isSelf && <Text variant="sub-text">You cannot change your own admin role.</Text>}
              {field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}
            </Field>
          )}
        </FormischField>
      </Flex>

      <Spacer />

      <Flex alignItems="center" justifyBetween="end">
        <LinkButton href="/admin/users" variant="outline">
          Cancel
        </LinkButton>

        <Button type="submit" disabled={loading}>
          {loading
            ? isEdit
              ? "Saving..."
              : "Creating..."
            : isEdit
              ? "Save Changes"
              : "Create User"}
        </Button>
      </Flex>
    </Form>
  );
}

export default UserForm;
