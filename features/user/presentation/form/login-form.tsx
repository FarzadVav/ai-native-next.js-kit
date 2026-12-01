"use client";

import * as v from "valibot";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Form,
  Field as FormischField,
  reset,
  submit,
  useForm,
  type SubmitHandler,
} from "@formisch/react";
import { REGEXP_ONLY_DIGITS } from "input-otp";

import { Input } from "@/shared/ui/input";
import { toast } from "@/shared/ui/toast";
import { Button } from "@/shared/ui/button";
import { DialogClose, DialogFooter } from "@/shared/ui/dialog";
import { Field, FieldLabel, FieldError } from "@/shared/ui/field";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/shared/ui/input-otp";

import { sendLoginCode, loginWithCode } from "../user.action";

const PhoneSchema = v.object({
  phoneNumber: v.pipe(v.string(), v.regex(/^09\d{9}$/, "Enter a valid phone number.")),
});

const OTPSchema = v.object({
  code: v.pipe(v.string(), v.regex(/^\d{4}$/, "Enter a valid 4-digit code.")),
});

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
    setLoading(true);

    try {
      const result = await sendLoginCode(output.phoneNumber);

      if (!result.success) {
        toast.add({
          title: "Something went wrong",
          description: result.message,
          type: "error",
        });
        return;
      }

      setPhoneNumber(output.phoneNumber);
      reset(otpForm);
      setStep(2);

      toast.add({
        title: "Code sent",
        description: result.message,
        type: "success",
      });
    } catch {
      toast.add({
        title: "Something went wrong",
        description: "Could not send the verification code.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP and login
  const handleOTPSubmit: SubmitHandler<typeof OTPSchema> = async (output) => {
    setLoading(true);

    try {
      const result = await loginWithCode(phoneNumber, output.code);

      if (!result.success) {
        toast.add({
          title: "Login failed",
          description: result.message,
          type: "error",
        });
        return;
      }

      toast.add({
        title: "Login successful",
        description: result.message,
        type: "success",
      });

      reset(phoneForm);
      reset(otpForm);
      setStep(1);
      onSuccess?.();
      router.refresh();
    } catch {
      toast.add({
        title: "Something went wrong",
        description: "Could not verify the code.",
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

  return (
    <div>
      {step === 1 ? (
        <Form of={phoneForm} onSubmit={handlePhoneSubmit}>
          <FormischField of={phoneForm} path={["phoneNumber"]}>
            {(field) => (
              <Field data-invalid={field.errors !== null}>
                <FieldLabel htmlFor="phonenumber">Phone number</FieldLabel>

                <Input
                  {...field.props}
                  id="phonenumber"
                  type="tel"
                  value={field.input ?? ""}
                  placeholder="09** *** ***"
                  autoComplete="tel"
                  aria-invalid={field.errors !== null}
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

          <DialogFooter className="mt-6">
            <DialogClose
              render={
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              }
            />

            <Button type="submit" disabled={loading}>
              {loading ? "Sending..." : "Get Code"}
            </Button>
          </DialogFooter>
        </Form>
      ) : (
        <Form of={otpForm} onSubmit={handleOTPSubmit}>
          <div className="space-y-2">
            <h2 className="text-lg font-semibold">Enter the code we sent</h2>

            <p className="text-muted-foreground text-sm">
              We sent a code to <span className="text-foreground font-medium">{phoneNumber}</span>
            </p>
          </div>

          <FormischField of={otpForm} path={["code"]}>
            {(field) => (
              <Field data-invalid={field.errors !== null} className="mt-4">
                <FieldLabel htmlFor="otp">Verification code</FieldLabel>

                <InputOTP
                  id="otp"
                  maxLength={4}
                  value={field.input ?? ""}
                  onChange={(value) => {
                    field.onChange(value);

                    // Automatically submit when all four digits are entered.
                    if (value.length === 4 && !loading) {
                      submit(otpForm);
                    }
                  }}
                  inputMode="numeric"
                  pattern={REGEXP_ONLY_DIGITS}
                  autoComplete="one-time-code"
                  autoFocus
                  disabled={loading}
                  aria-invalid={field.errors !== null}
                  containerClassName="mt-2"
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

          <DialogFooter className="mt-6">
            <Button type="button" variant="outline" onClick={handleChangeNumber} disabled={loading}>
              Change Number
            </Button>

            <Button type="submit" disabled={loading}>
              {loading ? "Logging in..." : "Login"}
            </Button>
          </DialogFooter>
        </Form>
      )}
    </div>
  );
}

export default LoginForm;
