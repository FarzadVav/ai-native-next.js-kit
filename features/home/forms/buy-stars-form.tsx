"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  AtSignIcon,
  BadgeCheckIcon,
  BotIcon,
  CrownIcon,
  LockIcon,
  ShieldAlertIcon,
  ShieldCheckIcon,
  SparklesIcon,
  UserCheckIcon,
} from "lucide-react";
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
import Container from "@/shared/ui/container";
import { Input } from "@/shared/ui/input";
import { Badge } from "@/shared/ui/badge";
import { toast } from "@/shared/ui/toast";
import { Button } from "@/shared/ui/button";
import LinkButton from "@/shared/ui/link-button";
import { Separator } from "@/shared/ui/separator";
import { createLogger } from "@/services/logging/logging";
import LoginForm from "@/features/user/forms/login-form";
import { Alert, AlertDescription, AlertTitle } from "@/shared/ui/alert";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/shared/ui/field";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import { prepareStarsPurchase } from "@/features/shop/functions/shop.prepare-stars-purchase.function";
import { confirmStarsPurchase } from "@/features/shop/functions/shop.confirm-stars-purchase.function";
import { recheckOrderPayment } from "@/features/shop/functions/shop.recheck-order-payment.function";
import { cancelPendingOrder } from "@/features/shop/functions/shop.cancel-order.function";
import { formatShopPrice, ORDER_STATUS_LABELS } from "@/features/shop/shop.helpers";
import type {
  PrepareStarsPurchaseInput,
  PrepareStarsPurchaseResult,
} from "@/features/shop/shop.types";
import type { ActiveOrderSummary } from "../widgets/buy-stars-workspace";
import { BuyStarsFormSchema, BuyStarsKycFormSchema } from "../home.schemas";
import { AML_THRESHOLD_IRT, STAR_PRESETS, STAR_PRICE_IRT } from "../home.data";

type BuyStarsFormProps = {
  userId?: string;
  isAuthenticated: boolean;
  isBlocked?: boolean;
  activeOrder?: ActiveOrderSummary | null;
  initialUnitPriceIrt?: number;
};

type KycValues = {
  firstName: string;
  lastName: string;
  nationalCode: string;
};

const PRICE_FORMATTER = new Intl.NumberFormat("fa-IR");

function normalizeTelegramUsername(value: string): string {
  const trimmed = value.trim().replace(/^@+/, "");
  return trimmed ? `@${trimmed}` : "";
}

function getAccountInitials(fullName: string, username: string): string {
  const source = fullName.trim() || username.replace(/^@+/, "");
  return source.slice(0, 2).toUpperCase();
}

function BuyStarsForm({
  userId,
  isAuthenticated,
  isBlocked = false,
  activeOrder = null,
  initialUnitPriceIrt = STAR_PRICE_IRT,
}: BuyStarsFormProps) {
  const router = useRouter();
  const [step, setStep] = useState<"input" | "confirm">("input");
  const [loading, setLoading] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [recheckingOrder, setRecheckingOrder] = useState(false);
  const [cancellingOrder, setCancellingOrder] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [previewStars, setPreviewStars] = useState(250);
  const [prepared, setPrepared] = useState<PrepareStarsPurchaseResult | null>(null);
  const [pendingInputAfterLogin, setPendingInputAfterLogin] =
    useState<PrepareStarsPurchaseInput | null>(null);

  const hasActiveOrder = Boolean(activeOrder);
  const isUnpaidPendingOrder =
    activeOrder?.status === "pending" && activeOrder.paymentStatus === "pending";

  useEffect(() => {
    // Reset confirming state if the browser restores this page from bfcache after gateway back-navigation.
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        setConfirming(false);
      }
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  const form = useForm({
    schema: BuyStarsFormSchema,
    initialInput: {
      starsAmount: 250,
      telegramUsername: "",
    },
  });

  const kycForm = useForm({
    schema: BuyStarsKycFormSchema,
    initialInput: {
      firstName: "",
      lastName: "",
      nationalCode: "",
    },
  });

  const isDisabled = loading || confirming || hasActiveOrder || isBlocked;
  const safeStars = Number.isFinite(previewStars) && previewStars > 0 ? previewStars : 0;
  const estimatedPriceIrt = safeStars * initialUnitPriceIrt;
  const estimatedRequiresKyc = estimatedPriceIrt > AML_THRESHOLD_IRT;

  const handleRecheckActiveOrder = async () => {
    if (!activeOrder) {
      return;
    }

    const log = createLogger("shop", userId ?? "user");
    setRecheckingOrder(true);

    try {
      const result = await recheckOrderPayment(activeOrder.id);
      if (!result.success) {
        toast.add({
          title: "استعلام ناموفق بود",
          description: result.message,
          type: "error",
        });
        return;
      }

      toast.add({
        title: "وضعیت سفارش به‌روزرسانی شد",
        description: result.message,
        type: "success",
      });
      router.refresh();
    } catch (error) {
      log.error("Active order recheck failed", error, { orderId: activeOrder.id });
      toast.add({
        title: "خطا",
        description: "امکان بررسی وضعیت پرداخت وجود نداشت.",
        type: "error",
      });
    } finally {
      setRecheckingOrder(false);
    }
  };

  const handleCancelActiveOrder = async () => {
    if (!activeOrder) {
      return;
    }

    const log = createLogger("shop", userId ?? "user");
    setCancellingOrder(true);

    try {
      const result = await cancelPendingOrder(activeOrder.id);
      if (!result.success) {
        toast.add({
          title: "لغو سفارش ناموفق بود",
          description: result.message,
          type: "error",
        });
        return;
      }

      toast.add({
        title: "وضعیت سفارش به‌روزرسانی شد",
        description: result.message,
        type: "success",
      });
      setCancelDialogOpen(false);
      router.refresh();
    } catch (error) {
      log.error("Active order cancel failed", error, { orderId: activeOrder.id });
      toast.add({
        title: "خطا",
        description: "امکان لغو سفارش وجود نداشت.",
        type: "error",
      });
    } finally {
      setCancellingOrder(false);
    }
  };

  const handleSelectPreset = (amount: number) => {
    setInput(form, { path: ["starsAmount"], input: amount });
    setPreviewStars(amount);
  };

  const runPreparePurchase = async (input: PrepareStarsPurchaseInput) => {
    const log = createLogger("shop", userId ?? "user");
    setLoading(true);

    try {
      const result = await prepareStarsPurchase(input);

      if (!result.success || !result.data) {
        log.warn("Prepare stars purchase failed", {
          starsAmount: input.starsAmount,
          telegramUsername: input.telegramUsername,
          reason: result.message,
        });
        toast.add({
          title: "خطا در بررسی سفارش",
          description: result.message,
          type: "error",
        });
        router.refresh();
        return;
      }

      const data = result.data;
      setPrepared(data);
      setInput(kycForm, { path: ["firstName"], input: data.existingKyc.firstName ?? "" });
      setInput(kycForm, { path: ["lastName"], input: data.existingKyc.lastName ?? "" });
      setInput(kycForm, { path: ["nationalCode"], input: data.existingKyc.nationalCode ?? "" });
      setStep("confirm");

      log.info("Prepared stars purchase preview", {
        starsAmount: data.quote.starsAmount,
        totalAmountIrt: data.quote.totalAmountIrt,
        telegramUsername: data.telegramAccount.username,
        requiresKyc: data.quote.requiresKyc,
      });

      toast.add({
        title: "اطلاعات حساب و قیمت لحظه‌ای دریافت شد",
        description: `حساب ${data.telegramAccount.fullName} (${data.telegramAccount.username}) آماده تایید نهایی است.`,
        type: "success",
      });
    } catch (error) {
      log.error("Prepare stars purchase threw an unexpected error", error);
      toast.add({
        title: "خطای غیرمنتظره",
        description: "امکان استعلام قیمت و حساب تلگرام وجود ندارد. لطفاً دوباره تلاش کنید.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleStepOneSubmit: SubmitHandler<typeof BuyStarsFormSchema> = async (output) => {
    const log = createLogger("shop", userId ?? "anonymous");
    const normalizedHandle = normalizeTelegramUsername(output.telegramUsername);

    if (isBlocked) {
      toast.add({
        title: "حساب کاربری مسدود است",
        description: "حساب شما توسط مدیریت مسدود شده و امکان ثبت سفارش ندارید.",
        type: "error",
      });
      return;
    }

    if (hasActiveOrder) {
      log.warn("Purchase blocked due to active order in queue", {
        starsAmount: output.starsAmount,
        activeOrderId: activeOrder?.id,
        activeOrderStatus: activeOrder?.status,
      });
      toast.add({
        title: isUnpaidPendingOrder ? "سفارش در انتظار پرداخت دارید" : "سفارش در صف انجام دارید",
        description: "تا تکمیل یا تعیین وضعیت سفارش فعلی، امکان ثبت سفارش جدید وجود ندارد.",
        type: "warning",
      });
      return;
    }

    const requestInput: PrepareStarsPurchaseInput = {
      starsAmount: output.starsAmount,
      telegramUsername: normalizedHandle,
    };

    if (!isAuthenticated) {
      log.info("Unauthenticated user initiated stars purchase; opening login dialog", {
        starsAmount: output.starsAmount,
        telegramUsername: normalizedHandle,
      });
      setPendingInputAfterLogin(requestInput);
      toast.add({
        title: "ورود به حساب کاربری",
        description: "برای استعلام قیمت لحظه‌ای و آیدی تلگرام ابتدا وارد شوید.",
        type: "info",
      });
      setLoginOpen(true);
      return;
    }

    await runPreparePurchase(requestInput);
  };

  const executeConfirmPurchase = async (kyc?: KycValues) => {
    if (!prepared) {
      return;
    }

    const log = createLogger("shop", userId ?? "user");
    setConfirming(true);

    try {
      const result = await confirmStarsPurchase({
        starsAmount: prepared.quote.starsAmount,
        telegramUsername: prepared.telegramAccount.username,
        ...(kyc
          ? {
              firstName: kyc.firstName,
              lastName: kyc.lastName,
              nationalCode: kyc.nationalCode,
            }
          : {}),
      });

      if (!result.success || !result.data) {
        log.warn("Confirm stars purchase failed", {
          starsAmount: prepared.quote.starsAmount,
          telegramUsername: prepared.telegramAccount.username,
          reason: result.message,
        });
        toast.add({
          title: "خطا در ثبت سفارش",
          description: result.message,
          type: "error",
        });
        setConfirming(false);
        return;
      }

      log.info("Redirecting user to ZarinPal payment gateway", {
        orderId: result.data.orderId,
        authority: result.data.authority,
      });

      toast.add({
        title: "سفارش با موفقیت ثبت شد",
        description: "در حال انتقال به درگاه پرداخت زرین‌پال...",
        type: "info",
      });

      window.location.assign(result.data.paymentUrl);
    } catch (error) {
      log.error("Confirm stars purchase threw an unexpected error", error);
      toast.add({
        title: "خطا در اتصال به درگاه پرداخت",
        description: "امکان انتقال به درگاه پرداخت وجود ندارد. لطفاً دوباره تلاش کنید.",
        type: "error",
      });
      setConfirming(false);
    }
  };

  const handleKycConfirmedSubmit: SubmitHandler<typeof BuyStarsKycFormSchema> = async (output) => {
    await executeConfirmPurchase(output);
  };

  const handleBackToEdit = () => {
    setStep("input");
    setPrepared(null);
  };

  return (
    <>
      {isBlocked ? (
        <Alert variant="destructive">
          <LockIcon className="size-5 shrink-0" aria-hidden="true" />
          <Flex direction="col" gap="sm">
            <AlertTitle>حساب کاربری شما مسدود شده است</AlertTitle>
            <AlertDescription>
              تا زمان رفع مسدودیت توسط تیم پشتیبانی، امکان ثبت سفارش یا خرید استارز وجود ندارد.
            </AlertDescription>
          </Flex>
        </Alert>
      ) : activeOrder ? (
        <Alert variant="warning">
          <ShieldAlertIcon className="size-5 shrink-0" aria-hidden="true" />
          <Flex direction="col" gap="sm">
            <AlertTitle>
              {isUnpaidPendingOrder
                ? "شما یک سفارش در انتظار پرداخت دارید"
                : "شما یک سفارش در صف انجام دارید"}
            </AlertTitle>
            <AlertDescription>
              سفارش «{activeOrder.productTitle}» (کد{" "}
              <span dir="ltr">{activeOrder.id.slice(0, 8)}</span> ·{" "}
              {formatShopPrice(activeOrder.amount, activeOrder.currency)}) در وضعیت «
              {ORDER_STATUS_LABELS[activeOrder.status]}» است.{" "}
              {isUnpaidPendingOrder
                ? "برای ثبت سفارش جدید، ابتدا پرداخت را تکمیل کنید یا این سفارش را لغو کنید."
                : "مطابق قوانین فروشگاه، تا زمان تکمیل یا تعیین وضعیت سفارش فعلی امکان ثبت سفارش جدید وجود ندارد."}
            </AlertDescription>
            <Flex gap="sm" wrap="wrap">
              {isUnpaidPendingOrder && activeOrder.paymentUrl ? (
                <Button
                  type="button"
                  size="sm"
                  nativeButton={false}
                  render={<a href={activeOrder.paymentUrl} rel="noopener noreferrer" />}
                >
                  ادامه پرداخت
                </Button>
              ) : null}
              {isUnpaidPendingOrder ? (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={recheckingOrder || cancellingOrder}
                    onClick={() => void handleRecheckActiveOrder()}
                  >
                    {recheckingOrder ? "در حال بررسی..." : "استعلام وضعیت"}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={recheckingOrder || cancellingOrder}
                    onClick={() => setCancelDialogOpen(true)}
                  >
                    لغو سفارش
                  </Button>
                </>
              ) : null}
              <LinkButton href="/user/orders" variant="outline" size="sm">
                مشاهده وضعیت سفارش
              </LinkButton>
            </Flex>
          </Flex>
        </Alert>
      ) : null}

      {isBlocked || hasActiveOrder ? <Spacer size="md" /> : null}

      {step === "input" || !prepared ? (
        <Form of={form} onSubmit={handleStepOneSubmit}>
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
                    disabled={isDisabled}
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
                  <Container dir="ltr" className="relative">
                    <Input
                      id="starsAmount"
                      name={field.props.name}
                      type="number"
                      min={50}
                      max={100000}
                      step={1}
                      placeholder="250"
                      disabled={isDisabled}
                      value={field.input ?? ""}
                      aria-invalid={field.errors !== null}
                      className="bg-background/80 border-border h-11 [appearance:textfield] ps-4 pe-20 text-start font-medium [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                      onBlur={field.props.onBlur}
                      onChange={(event) => {
                        const nextValue = event.currentTarget.valueAsNumber;
                        const parsed = Number.isNaN(nextValue) ? 0 : nextValue;
                        field.onChange(parsed);
                        setPreviewStars(parsed);
                      }}
                    />
                    <Text
                      inline
                      className="text-secondary pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-xs font-semibold"
                    >
                      استارز
                    </Text>
                  </Container>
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
                  <Container dir="ltr" className="relative">
                    <Input
                      id="telegramUsername"
                      type="text"
                      placeholder="@username"
                      disabled={isDisabled}
                      value={field.input ?? ""}
                      aria-invalid={field.errors !== null}
                      className="bg-background/80 border-border h-11 ps-9 pe-4 text-start"
                      name={field.props.name}
                      onBlur={field.props.onBlur}
                      onChange={(event) => {
                        field.onChange(event.currentTarget.value);
                      }}
                    />
                    <AtSignIcon
                      className="text-muted-foreground pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2"
                      aria-hidden="true"
                    />
                  </Container>
                  <FieldDescription>
                    بدون نیاز به رمز عبور؛ در مرحله بعد نام حساب تلگرام با MTProto استعلام می‌شود.
                  </FieldDescription>
                  {field.errors && (
                    <FieldError errors={field.errors.map((message) => ({ message }))} />
                  )}
                </Field>
              )}
            </FormischField>

            <Flex
              direction="col"
              wrap="wrap"
              gap="sm"
              className="bg-background/70 border-border/80 mobile:flex-row mobile:items-center mobile:px-space-lg w-full items-start justify-between rounded-2xl border px-4 py-3"
            >
              <Flex direction="col" gap="none">
                <Text variant="sub-text">مبلغ تقریبی با نرخ لحظه‌ای دلار</Text>
                <Text variant="title">{PRICE_FORMATTER.format(estimatedPriceIrt)} تومان</Text>
              </Flex>
              <Text variant="sub-text" inline>
                هر استارز {PRICE_FORMATTER.format(initialUnitPriceIrt)} تومان
              </Text>
            </Flex>

            {estimatedRequiresKyc ? (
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
              disabled={isDisabled}
              className="mobile:text-base h-auto min-h-12 w-full rounded-2xl py-2.5 text-center text-sm leading-snug font-semibold whitespace-normal shadow-[0_12px_32px_-8px_rgba(50,171,231,0.55)]"
            >
              <SparklesIcon className="size-4" aria-hidden="true" />
              {loading ? "در حال استعلام قیمت و آیدی تلگرام..." : "ادامه و استعلام حساب"}
              <ArrowLeftIcon className="size-4" aria-hidden="true" />
            </Button>
          </Flex>
        </Form>
      ) : (
        <Flex direction="col" gap="md" alignItems="stretch">
          <Flex alignItems="center" justifyBetween="space-between" wrap="wrap">
            <Flex direction="col" gap="none">
              <Text variant="title">تایید اطلاعات و انتقال به درگاه</Text>
              <Text variant="sub-text">
                مشخصات حساب تلگرام و قیمت نهایی را پیش از پرداخت بررسی کنید.
              </Text>
            </Flex>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={confirming}
              onClick={handleBackToEdit}
            >
              <ArrowRightIcon className="size-4" aria-hidden="true" />
              ویرایش
            </Button>
          </Flex>

          <Container className="bg-background/75 border-border/80 p-space-md rounded-2xl border">
            <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="md">
              <Flex alignItems="center" gap="md" className="min-w-0">
                {prepared.telegramAccount.photoDataUrl ? (
                  <Image
                    src={prepared.telegramAccount.photoDataUrl}
                    alt={prepared.telegramAccount.fullName}
                    width={48}
                    height={48}
                    unoptimized
                    className="border-primary/40 size-12 shrink-0 rounded-full border object-cover"
                  />
                ) : (
                  <Flex
                    alignItems="center"
                    justifyBetween="center"
                    gap="none"
                    className="bg-primary/20 text-primary border-primary/30 size-12 shrink-0 rounded-full border text-sm font-bold"
                  >
                    {getAccountInitials(
                      prepared.telegramAccount.fullName,
                      prepared.telegramAccount.username,
                    )}
                  </Flex>
                )}

                <Flex direction="col" gap="none" className="min-w-0 break-words">
                  <Flex alignItems="center" gap="sm" wrap="wrap">
                    <Text variant="title">{prepared.telegramAccount.fullName}</Text>
                    {prepared.telegramAccount.isVerified ? (
                      <Badge variant="default">
                        <BadgeCheckIcon className="size-3" aria-hidden="true" />
                        تاییدشده
                      </Badge>
                    ) : null}
                    {prepared.telegramAccount.isPremium ? (
                      <Badge variant="secondary">
                        <CrownIcon className="size-3" aria-hidden="true" />
                        پرمیوم
                      </Badge>
                    ) : null}
                    {prepared.telegramAccount.isBot ? (
                      <Badge variant="outline">
                        <BotIcon className="size-3" aria-hidden="true" />
                        ربات
                      </Badge>
                    ) : null}
                  </Flex>
                  <Text variant="sub-text" inline>
                    <Text variant="sub-text" inline dir="ltr" className="break-all">
                      {prepared.telegramAccount.username}
                    </Text>{" "}
                    · شناسه:{" "}
                    <Text variant="sub-text" inline dir="ltr" className="break-all">
                      {prepared.telegramAccount.id}
                    </Text>
                  </Text>
                </Flex>
              </Flex>

              <Badge variant="outline">
                {prepared.telegramAccount.source === "mtproto"
                  ? "استعلام MTProto"
                  : "پیش‌نمایش آزمایشی"}
              </Badge>
            </Flex>
          </Container>

          <Container className="bg-background/75 border-border/80 p-space-md rounded-2xl border">
            <Flex direction="col" gap="sm" alignItems="stretch">
              <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="sm">
                <Text variant="sub-text">تعداد استارز</Text>
                <Text>{PRICE_FORMATTER.format(prepared.quote.starsAmount)} استارز</Text>
              </Flex>
              <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="sm">
                <Text variant="sub-text">نرخ لحظه‌ای دلار</Text>
                <Text>{PRICE_FORMATTER.format(prepared.quote.usdRateIrt)} تومان</Text>
              </Flex>
              <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="sm">
                <Text variant="sub-text">قیمت هر استارز</Text>
                <Text>{PRICE_FORMATTER.format(prepared.quote.unitPriceIrt)} تومان</Text>
              </Flex>
              <Separator />
              <Flex alignItems="center" justifyBetween="space-between" wrap="wrap" gap="sm">
                <Text variant="title">مبلغ نهایی قابل پرداخت</Text>
                <Text variant="title" className="text-primary">
                  {PRICE_FORMATTER.format(prepared.quote.totalAmountIrt)} تومان
                </Text>
              </Flex>
            </Flex>
          </Container>

          {prepared.quote.requiresKyc ? (
            <Form of={kycForm} onSubmit={handleKycConfirmedSubmit}>
              <Flex direction="col" gap="md">
                <Alert variant="warning">
                  <UserCheckIcon className="size-5 shrink-0" aria-hidden="true" />
                  <Flex direction="col" gap="none">
                    <AlertTitle>احراز هویت بالای ۵ میلیون تومان (مبارزه با پول‌شویی)</AlertTitle>
                    <AlertDescription>
                      با توجه به مبلغ سفارش، وارد کردن نام، نام خانوادگی و کدملی معتبر الزامی است.
                    </AlertDescription>
                  </Flex>
                </Alert>

                <FormischField of={kycForm} path={["firstName"]}>
                  {(field) => (
                    <Field data-invalid={field.errors !== null}>
                      <FieldLabel htmlFor="kycFirstName">نام</FieldLabel>
                      <Input
                        id="kycFirstName"
                        type="text"
                        placeholder="مثلاً امیر"
                        disabled={confirming}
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

                <FormischField of={kycForm} path={["lastName"]}>
                  {(field) => (
                    <Field data-invalid={field.errors !== null}>
                      <FieldLabel htmlFor="kycLastName">نام خانوادگی</FieldLabel>
                      <Input
                        id="kycLastName"
                        type="text"
                        placeholder="مثلاً محمدی"
                        disabled={confirming}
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

                <FormischField of={kycForm} path={["nationalCode"]}>
                  {(field) => (
                    <Field data-invalid={field.errors !== null}>
                      <FieldLabel htmlFor="kycNationalCode">کد ملی (۱۰ رقم)</FieldLabel>
                      <Input
                        id="kycNationalCode"
                        type="text"
                        dir="ltr"
                        maxLength={10}
                        inputMode="numeric"
                        placeholder="0012345678"
                        disabled={confirming}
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

                <Spacer size="sm" />

                <Button
                  type="submit"
                  size="lg"
                  disabled={confirming}
                  className="mobile:text-base h-auto min-h-12 w-full rounded-2xl py-2.5 text-center text-sm leading-snug font-semibold whitespace-normal shadow-[0_12px_32px_-8px_rgba(50,171,231,0.55)]"
                >
                  <ShieldCheckIcon className="size-4" aria-hidden="true" />
                  {confirming
                    ? "در حال ثبت سفارش و انتقال به زرین‌پال..."
                    : "تایید نهایی و پرداخت در درگاه زرین‌پال"}
                  <ArrowLeftIcon className="size-4" aria-hidden="true" />
                </Button>
              </Flex>
            </Form>
          ) : (
            <Button
              type="button"
              size="lg"
              disabled={confirming}
              onClick={() => void executeConfirmPurchase()}
              className="mobile:text-base h-auto min-h-12 w-full rounded-2xl py-2.5 text-center text-sm leading-snug font-semibold whitespace-normal shadow-[0_12px_32px_-8px_rgba(50,171,231,0.55)]"
            >
              <ShieldCheckIcon className="size-4" aria-hidden="true" />
              {confirming
                ? "در حال ثبت سفارش و انتقال به زرین‌پال..."
                : "تایید نهایی و پرداخت در درگاه زرین‌پال"}
              <ArrowLeftIcon className="size-4" aria-hidden="true" />
            </Button>
          )}
        </Flex>
      )}

      <Dialog
        open={cancelDialogOpen}
        onOpenChange={(open) => {
          if (!cancellingOrder) {
            setCancelDialogOpen(open);
          }
        }}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>سفارش در انتظار پرداخت لغو شود؟</DialogTitle>
            <DialogDescription>
              {activeOrder
                ? `آیا مطمئن هستید که سفارش «${activeOrder.productTitle}» (کد ${activeOrder.id.slice(0, 8)}) لغو شود؟ پیش از لغو، وضعیت پرداخت از درگاه استعلام می‌شود.`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose
              render={
                <Button type="button" variant="outline" disabled={cancellingOrder}>
                  انصراف
                </Button>
              }
            />
            <Button
              type="button"
              variant="destructive"
              disabled={cancellingOrder}
              onClick={() => void handleCancelActiveOrder()}
            >
              {cancellingOrder ? "در حال لغو..." : "تایید لغو سفارش"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={loginOpen}
        onOpenChange={(open) => {
          setLoginOpen(open);
          if (!open) {
            setPendingInputAfterLogin(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>ورود به حساب کاربری گت استارز</DialogTitle>
          </DialogHeader>
          <LoginForm
            onSuccess={() => {
              setLoginOpen(false);
              const queuedInput = pendingInputAfterLogin;
              setPendingInputAfterLogin(null);
              router.refresh();
              if (queuedInput) {
                void runPreparePurchase(queuedInput);
              } else {
                toast.add({
                  title: "خوش آمدید",
                  description: "اکنون می‌توانید خرید استارز خود را ادامه دهید.",
                  type: "success",
                });
              }
            }}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}

export default BuyStarsForm;
