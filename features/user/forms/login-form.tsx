"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import {
  Form,
  reset,
  submit,
  useForm,
  Field as FormischField,
  type SubmitHandler,
} from "@formisch/react";

import Text from "@/shared/ui/text";
import Flex from "@/shared/ui/flex";
import Spacer from "@/shared/ui/spacer";
import { Input } from "@/shared/ui/input";
import { toast } from "@/shared/ui/toast";
import { Button } from "@/shared/ui/button";
import { login } from "../functions/user.login.function";
import { OTPSchema, PhoneSchema } from "../user.schemas";
import { createLogger } from "@/services/logging/logging";
import { DialogClose, DialogFooter } from "@/shared/ui/dialog";
import { sendOTPCode } from "../functions/user.send-otp.function";
import { Field, FieldLabel, FieldError } from "@/shared/ui/field";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/shared/ui/input-otp";

type LoginFormProps = {
  onSuccess?: () => void;
};

function LoginForm({ onSuccess }: LoginFormProps) {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [loading, setLoading] = useState(false);

  // Phone form
  const phoneForm = useForm({
    schema: PhoneSchema,
    initialInput: {
      phoneNumber: "",
    },
  });

  // OTP form
  const otpForm = useForm({
    schema: OTPSchema,
    initialInput: {
      code: "",
    },
  });

  // Step 1: Send verification code
  const handlePhoneSubmit: SubmitHandler<typeof PhoneSchema> = async (output) => {
    const log = createLogger("user", output.phoneNumber);
    setLoading(true);

    try {
      const result = await sendOTPCode(output.phoneNumber);

      if (!result.success) {
        log.warn("Client OTP request failed", { reason: result.message });
        toast.add({
          title: "خطا در ارسال کد",
          description: result.message,
          type: "error",
        });
        return;
      }

      log.info("Client OTP requested");
      setPhoneNumber(output.phoneNumber);
      reset(otpForm);
      setStep(2);

      toast.add({
        title: "کد تایید ارسال شد",
        description: result.data?.devOtpCode
          ? `${result.message} — کد تایید: ${result.data.devOtpCode}`
          : result.message,
        type: "success",
        ...(result.data?.devOtpCode ? { timeout: 10000 } : {}),
      });
    } catch (error) {
      log.error("Client OTP request threw an unexpected error", error);
      toast.add({
        title: "خطا در ارسال کد",
        description: "امکان ارسال کد تایید وجود نداشت.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP and login
  const handleOTPSubmit: SubmitHandler<typeof OTPSchema> = async (output) => {
    const log = createLogger("user", phoneNumber || "anonymous");
    setLoading(true);

    try {
      const result = await login(phoneNumber, output.code);

      if (!result.success) {
        log.warn("Client login failed", { reason: result.message });
        toast.add({
          title: "ورود ناموفق بود",
          description: result.message,
          type: "error",
        });
        return;
      }

      log.info("Client login succeeded");
      toast.add({
        title: "ورود موفق",
        description: result.message,
        type: "success",
      });

      reset(phoneForm);
      reset(otpForm);
      setStep(1);
      onSuccess?.();
      router.refresh();
    } catch (error) {
      log.error("Client login threw an unexpected error", error);
      toast.add({
        title: "خطا در تایید کد",
        description: "امکان تایید کد وجود نداشت.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  // Back to phone number step
  const handleChangeNumber = () => {
    reset(otpForm);
    setStep(1);
  };

  return step === 1 ? (
    <Form of={phoneForm} onSubmit={handlePhoneSubmit}>
      <FormischField of={phoneForm} path={["phoneNumber"]}>
        {(field) => (
          <Field data-invalid={field.errors !== null}>
            <FieldLabel htmlFor="phonenumber">شماره موبایل</FieldLabel>

            <Input
              type="tel"
              id="phonenumber"
              autoComplete="tel"
              value={field.input ?? ""}
              placeholder="09********"
              aria-invalid={field.errors !== null}
              {...field.props}
            />

            {field.errors && (
              <FieldError
                errors={field.errors.map((message) => ({
                  message,
                }))}
              />
            )}
          </Field>
        )}
      </FormischField>

      <Spacer />

      <DialogFooter>
        <DialogClose
          render={
            <Button type="button" variant="outline">
              انصراف
            </Button>
          }
        />

        <Button type="submit" disabled={loading}>
          {loading ? "در حال ارسال..." : "دریافت کد"}
        </Button>
      </DialogFooter>
    </Form>
  ) : (
    <Form of={otpForm} onSubmit={handleOTPSubmit}>
      <Flex direction="col" gap={"sm"}>
        <Text>کد تایید ارسال‌شده را وارد کنید</Text>
        <Text variant="sub-text">کد تایید به شماره {phoneNumber} ارسال شد</Text>
      </Flex>

      <Spacer />

      <FormischField of={otpForm} path={["code"]}>
        {(field) => (
          <Field data-invalid={field.errors !== null}>
            <FieldLabel htmlFor="otp">کد تایید</FieldLabel>

            <InputOTP
              id="otp"
              autoFocus
              maxLength={4}
              inputMode="numeric"
              disabled={loading}
              value={field.input ?? ""}
              autoComplete="one-time-code"
              pattern={REGEXP_ONLY_DIGITS}
              aria-invalid={field.errors !== null}
              onChange={(value) => {
                field.onChange(value);

                // Automatically submit when all four digits are entered.
                if (value.length === 4 && !loading) {
                  submit(otpForm);
                }
              }}
            >
              <InputOTPGroup className="flex-1 *:flex-1">
                <InputOTPSlot index={0} aria-invalid={field.errors !== null} />
                <InputOTPSlot index={1} aria-invalid={field.errors !== null} />
                <InputOTPSlot index={2} aria-invalid={field.errors !== null} />
                <InputOTPSlot index={3} aria-invalid={field.errors !== null} />
              </InputOTPGroup>
            </InputOTP>

            {field.errors && (
              <FieldError
                errors={field.errors.map((message) => ({
                  message,
                }))}
              />
            )}
          </Field>
        )}
      </FormischField>

      <Spacer />

      <DialogFooter>
        <Button type="button" variant="outline" onClick={handleChangeNumber} disabled={loading}>
          تغییر شماره
        </Button>

        <Button type="submit" disabled={loading}>
          {loading ? "در حال ورود..." : "ورود"}
        </Button>
      </DialogFooter>
    </Form>
  );
}

export default LoginForm;
