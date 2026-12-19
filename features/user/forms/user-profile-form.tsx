"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SaveIcon } from "lucide-react";
import { Form, useForm, Field as FormischField, type SubmitHandler } from "@formisch/react";

import Flex from "@/shared/ui/flex";
import Grid from "@/shared/ui/grid";
import Spacer from "@/shared/ui/spacer";
import { Input } from "@/shared/ui/input";
import { toast } from "@/shared/ui/toast";
import { Button } from "@/shared/ui/button";
import { createLogger } from "@/services/logging/logging";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/shared/ui/field";
import { UserKycSchema } from "../user.schemas";
import { updateUserProfile } from "../functions/user.update-profile.function";

type UserProfileFormProps = {
  currentUserId: string;
  phoneNumber: string | null;
  initialFirstName: string | null;
  initialLastName: string | null;
  initialNationalCode: string | null;
};

function UserProfileForm({
  currentUserId,
  phoneNumber,
  initialFirstName,
  initialLastName,
  initialNationalCode,
}: UserProfileFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const form = useForm({
    schema: UserKycSchema,
    initialInput: {
      firstName: initialFirstName ?? "",
      lastName: initialLastName ?? "",
      nationalCode: initialNationalCode ?? "",
    },
  });

  const handleSubmit: SubmitHandler<typeof UserKycSchema> = async (output) => {
    const log = createLogger("user", currentUserId);
    setLoading(true);

    try {
      const result = await updateUserProfile({
        firstName: output.firstName,
        lastName: output.lastName,
        nationalCode: output.nationalCode,
      });

      if (!result.success) {
        log.warn("User profile update failed", { reason: result.message });
        toast.add({
          title: "ذخیره مشخصات ناموفق بود",
          description: result.message,
          type: "error",
        });
        return;
      }

      log.info("User profile updated");
      toast.add({
        title: "مشخصات ذخیره شد",
        description: result.message,
        type: "success",
      });
      router.refresh();
    } catch (error) {
      log.error("User profile update threw an unexpected error", error);
      toast.add({
        title: "خطا",
        description: "امکان ذخیره مشخصات وجود نداشت. لطفاً دوباره تلاش کنید.",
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
          <FormischField of={form} path={["firstName"]}>
            {(field) => (
              <Field data-invalid={field.errors !== null}>
                <FieldLabel htmlFor="profile-firstName">نام</FieldLabel>
                <Input
                  id="profile-firstName"
                  type="text"
                  placeholder="نام خود را وارد کنید"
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
                <FieldLabel htmlFor="profile-lastName">نام خانوادگی</FieldLabel>
                <Input
                  id="profile-lastName"
                  type="text"
                  placeholder="نام خانوادگی خود را وارد کنید"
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
          <FormischField of={form} path={["nationalCode"]}>
            {(field) => (
              <Field data-invalid={field.errors !== null}>
                <FieldLabel htmlFor="profile-nationalCode">کد ملی</FieldLabel>
                <Input
                  id="profile-nationalCode"
                  type="text"
                  dir="ltr"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="۱۰ رقم انگلیسی بدون خط تیره"
                  disabled={loading}
                  value={field.input ?? ""}
                  aria-invalid={field.errors !== null}
                  {...field.props}
                />
                <FieldDescription>
                  برای خریدهای بالاتر از ۵ میلیون تومان (قوانین مبارزه با پولشویی) لازم است.
                </FieldDescription>
                {field.errors && (
                  <FieldError errors={field.errors.map((message) => ({ message }))} />
                )}
              </Field>
            )}
          </FormischField>

          <Field>
            <FieldLabel htmlFor="profile-phoneNumber">شماره تماس</FieldLabel>
            <Input
              id="profile-phoneNumber"
              type="tel"
              dir="ltr"
              value={phoneNumber ?? ""}
              readOnly
              disabled
              aria-readonly="true"
            />
            <FieldDescription>شماره تماس قابل تغییر نیست.</FieldDescription>
          </Field>
        </Grid>
      </Flex>

      <Spacer size="md" />

      <Flex justifyBetween="end">
        <Button type="submit" disabled={loading}>
          <SaveIcon className="size-4" aria-hidden="true" />
          {loading ? "در حال ذخیره..." : "ذخیره مشخصات"}
        </Button>
      </Flex>
    </Form>
  );
}

export default UserProfileForm;
