"use client";

import { useState } from "react";
import { AtSignIcon, ShieldAlertIcon, SparklesIcon, ArrowLeftIcon } from "lucide-react";
import {
  Form,
  setInput,
  useForm,
  Field as FormischField,
  type SubmitHandler,
} from "@formisch/react";

import Flex from "@/shared/ui/flex";
import Text from "@/shared/ui/text";
import Spacer from "@/shared/ui/spacer";
import { Input } from "@/shared/ui/input";
import { toast } from "@/shared/ui/toast";
import { Button } from "@/shared/ui/button";
import LinkButton from "@/shared/ui/link-button";
import { createLogger } from "@/services/logging/logging";
import LoginForm from "@/features/user/forms/login-form";
import { Alert, AlertDescription, AlertTitle } from "@/shared/ui/alert";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/shared/ui/field";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/shared/ui/dialog";
import { BuyStarsFormSchema } from "../home.schemas";
import { AML_THRESHOLD_IRT, STAR_PRESETS, STAR_PRICE_IRT } from "../home.data";

type BuyStarsFormProps = {
  userId?: string;
  isAuthenticated: boolean;
  hasPendingOrder?: boolean;
  onPreviewChange?: (starsAmount: number, telegramUsername: string) => void;
};

const PRICE_FORMATTER = new Intl.NumberFormat("fa-IR");

function normalizeTelegramUsername(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  return trimmed.startsWith("@") ? trimmed : `@${trimmed}`;
}

function BuyStarsForm({
  userId,
  isAuthenticated,
  hasPendingOrder = false,
  onPreviewChange,
}: BuyStarsFormProps) {
  const [loading, setLoading] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [previewStars, setPreviewStars] = useState(250);
  const [previewUsername, setPreviewUsername] = useState("");

  const form = useForm({
    schema: BuyStarsFormSchema,
    initialInput: {
      starsAmount: 250,
      telegramUsername: "",
    },
  });

  const safeStars = Number.isFinite(previewStars) && previewStars > 0 ? previewStars : 0;
  const totalPriceIrt = safeStars * STAR_PRICE_IRT;
  const requiresKyc = totalPriceIrt > AML_THRESHOLD_IRT;

  const updatePreview = (nextStars: number, nextUsername: string) => {
    setPreviewStars(nextStars);
    setPreviewUsername(nextUsername);
    onPreviewChange?.(nextStars, nextUsername);
  };

  const handleSelectPreset = (amount: number) => {
    setInput(form, { path: ["starsAmount"], input: amount });
    updatePreview(amount, previewUsername);
  };

  const handleSubmit: SubmitHandler<typeof BuyStarsFormSchema> = async (output) => {
    const log = createLogger("shop", userId ?? "anonymous");
    const normalizedHandle = normalizeTelegramUsername(output.telegramUsername);

    if (hasPendingOrder) {
      log.warn("Purchase blocked due to pending order in queue", {
        starsAmount: output.starsAmount,
      });
      toast.add({
        title: "سفارش در صف انجام دارید",
        description: "تا تکمیل یا تعیین وضعیت سفارش فعلی، امکان ثبت سفارش جدید وجود ندارد.",
        type: "warning",
      });
      return;
    }

    if (!isAuthenticated) {
      log.info("Unauthenticated user initiated stars purchase; opening login dialog", {
        starsAmount: output.starsAmount,
        telegramUsername: normalizedHandle,
      });
      toast.add({
        title: "ورود به حساب کاربری",
        description: "برای استعلام آیدی تلگرام و ادامه خرید ابتدا وارد شوید.",
        type: "info",
      });
      setLoginOpen(true);
      return;
    }

    setLoading(true);
    try {
      const estimatedTotal = output.starsAmount * STAR_PRICE_IRT;

      log.info("Buy stars form validated", {
        starsAmount: output.starsAmount,
        telegramUsername: normalizedHandle,
        estimatedTotalIrt: estimatedTotal,
        requiresKyc: estimatedTotal > AML_THRESHOLD_IRT,
      });

      toast.add({
        title: "درخواست خرید ثبت اولیه شد",
        description: `${PRICE_FORMATTER.format(output.starsAmount)} استارز برای ${normalizedHandle} به مبلغ ${PRICE_FORMATTER.format(estimatedTotal)} تومان آماده استعلام است.`,
        type: "success",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {hasPendingOrder ? (
        <Alert variant="warning">
          <ShieldAlertIcon className="size-5 shrink-0" aria-hidden="true" />
          <Flex direction="col" gap="sm">
            <AlertTitle>شما یک سفارش در صف انجام دارید</AlertTitle>
            <AlertDescription>
              مطابق قوانین فروشگاه، تا زمان تکمیل سفارش فعلی امکان ثبت سفارش جدید وجود ندارد.
            </AlertDescription>
            <LinkButton href="/user/orders" variant="outline" size="sm">
              مشاهده وضعیت سفارش
            </LinkButton>
          </Flex>
        </Alert>
      ) : null}

      <Form of={form} onSubmit={handleSubmit}>
        <Flex direction="col" gap="md">
          <Flex direction="col" gap="sm">
            <Text variant="sub-text">انتخاب سریع مقدار استارز</Text>
            <Flex gap="sm" wrap="wrap">
              {STAR_PRESETS.map((preset) => (
                <Button
                  key={preset}
                  type="button"
                  size="sm"
                  variant={previewStars === preset ? "secondary" : "outline"}
                  disabled={loading || hasPendingOrder}
                  onClick={() => handleSelectPreset(preset)}
                >
                  <SparklesIcon className="size-3.5" aria-hidden="true" />
                  {PRICE_FORMATTER.format(preset)}
                </Button>
              ))}
            </Flex>
          </Flex>

          <FormischField of={form} path={["starsAmount"]}>
            {(field) => (
              <Field data-invalid={field.errors !== null}>
                <FieldLabel htmlFor="starsAmount">مقدار استارز مورد نیاز</FieldLabel>
                <div className="relative">
                  <Input
                    id="starsAmount"
                    name={field.props.name}
                    type="number"
                    min={50}
                    max={100000}
                    step={1}
                    dir="ltr"
                    placeholder="250"
                    disabled={loading || hasPendingOrder}
                    value={field.input ?? ""}
                    aria-invalid={field.errors !== null}
                    className="bg-background/80 border-border h-11 pe-20 text-start font-medium"
                    onBlur={field.props.onBlur}
                    onChange={(event) => {
                      const nextValue = event.currentTarget.valueAsNumber;
                      const parsed = Number.isNaN(nextValue) ? 0 : nextValue;
                      field.onChange(parsed);
                      updatePreview(parsed, previewUsername);
                    }}
                  />
                  <span className="text-secondary pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-xs font-semibold">
                    STARS
                  </span>
                </div>
                <FieldDescription>حداقل ۵۰ و حداکثر ۱۰۰,۰۰۰ استارز در هر سفارش</FieldDescription>
                {field.errors && (
                  <FieldError errors={field.errors.map((message) => ({ message }))} />
                )}
              </Field>
            )}
          </FormischField>

          <FormischField of={form} path={["telegramUsername"]}>
            {(field) => (
              <Field data-invalid={field.errors !== null}>
                <FieldLabel htmlFor="telegramUsername">آیدی تلگرام مقصد</FieldLabel>
                <div className="relative">
                  <Input
                    id="telegramUsername"
                    type="text"
                    dir="ltr"
                    placeholder="@username"
                    disabled={loading || hasPendingOrder}
                    value={field.input ?? ""}
                    aria-invalid={field.errors !== null}
                    className="bg-background/80 border-border h-11 ps-9 text-start"
                    name={field.props.name}
                    onBlur={field.props.onBlur}
                    onChange={(event) => {
                      const nextVal = event.currentTarget.value;
                      field.onChange(nextVal);
                      updatePreview(previewStars, nextVal);
                    }}
                  />
                  <AtSignIcon
                    className="text-muted-foreground pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2"
                    aria-hidden="true"
                  />
                </div>
                <FieldDescription>
                  بدون نیاز به رمز عبور؛ پیش از پرداخت نام حساب تلگرام استعلام می‌شود.
                </FieldDescription>
                {field.errors && (
                  <FieldError errors={field.errors.map((message) => ({ message }))} />
                )}
              </Field>
            )}
          </FormischField>

          <div className="bg-background/70 border-border/80 gap-space-md px-space-lg flex w-full items-center justify-between rounded-2xl border py-3">
            <Flex direction="col" gap="none">
              <Text variant="sub-text">مبلغ تقریبی با نرخ لحظه‌ای دلار</Text>
              <Text variant="title">{PRICE_FORMATTER.format(totalPriceIrt)} تومان</Text>
            </Flex>
            <Text variant="sub-text" inline>
              هر استارز {PRICE_FORMATTER.format(STAR_PRICE_IRT)} تومان
            </Text>
          </div>

          {requiresKyc ? (
            <Alert variant="warning">
              <ShieldAlertIcon className="size-4 shrink-0" aria-hidden="true" />
              <AlertDescription>
                برای سفارش‌های بالای ۵ میلیون تومان، در مرحله بعدی نام، نام خانوادگی و کدملی جهت
                پیشگیری از پول‌شویی دریافت می‌شود.
              </AlertDescription>
            </Alert>
          ) : null}

          <Spacer size="sm" />

          <Button
            type="submit"
            size="lg"
            disabled={loading || hasPendingOrder}
            className="h-12 w-full rounded-2xl text-base font-semibold shadow-[0_12px_32px_-8px_rgba(50,171,231,0.55)]"
          >
            <SparklesIcon className="size-4" aria-hidden="true" />
            {loading ? "در حال بررسی..." : "ادامه و خرید استارز"}
            <ArrowLeftIcon className="size-4" aria-hidden="true" />
          </Button>
        </Flex>
      </Form>

      <Dialog open={loginOpen} onOpenChange={setLoginOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>ورود به حساب کاربری گت استارز</DialogTitle>
          </DialogHeader>
          <LoginForm
            onSuccess={() => {
              setLoginOpen(false);
              toast.add({
                title: "خوش آمدید",
                description: "اکنون می‌توانید خرید استارز خود را ادامه دهید.",
                type: "success",
              });
            }}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}

export default BuyStarsForm;
