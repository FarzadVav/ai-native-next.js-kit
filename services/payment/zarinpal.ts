import "dotenv/config";

import { createLogger } from "../logging/logging";

const PRODUCTION_API_BASE_URL = "https://payment.zarinpal.com/pg/v4/payment";
const PRODUCTION_GATEWAY_BASE_URL = "https://payment.zarinpal.com/pg/StartPay";
const SANDBOX_API_BASE_URL = "https://sandbox.zarinpal.com/pg/v4/payment";
const SANDBOX_GATEWAY_BASE_URL = "https://sandbox.zarinpal.com/pg/StartPay";

const paymentLog = createLogger("payment", "system");

if (!process.env.ZARINPAL_MERCHANT_ID) {
  paymentLog.warn("ZARINPAL_MERCHANT_ID environment variable is not configured");
}

export type ZarinpalCurrency = "IRR" | "IRT";

export type ZarinpalFeeType = "Merchant" | "Consumer" | "Payer" | (string & {});

export type ZarinpalTransactionStatus = "VERIFIED" | "PAID" | "IN_BANK" | "FAILED" | "REVERSED";

export interface ZarinpalPaymentMetadata {
  mobile?: string;
  email?: string;
  order_id?: string;
  auto_verify?: boolean;
  [key: string]: unknown;
}

export interface ZarinpalRequestPaymentInput {
  amount: number;
  callbackUrl: string;
  description: string;
  currency?: ZarinpalCurrency;
  metadata?: ZarinpalPaymentMetadata;
  referrerId?: string;
}

export interface ZarinpalRequestPaymentResult {
  code: number;
  message: string;
  authority: string;
  feeType: ZarinpalFeeType;
  fee: number;
  paymentUrl: string;
}

export interface ZarinpalVerifyPaymentInput {
  amount: number;
  authority: string;
}

export interface ZarinpalVerifyPaymentResult {
  code: number;
  message: string;
  refId: number;
  cardPan: string;
  cardHash: string;
  feeType: ZarinpalFeeType;
  fee: number;
  alreadyVerified: boolean;
}

export interface ZarinpalUnverifiedPayment {
  authority: string;
  amount: number;
  callbackUrl: string;
  type: string;
  matched: boolean;
  serviceVersion: string;
  feeType: ZarinpalFeeType;
  fee: number;
  date: string;
}

export interface ZarinpalReversePaymentResult {
  code: number;
  message: string;
}

export interface ZarinpalInquiryResult {
  code: number;
  message: string;
  status: ZarinpalTransactionStatus;
}

export interface ZarinpalFeeCalculationInput {
  amount: number;
  currency?: ZarinpalCurrency;
}

export interface ZarinpalFeeCalculationResult {
  code: number;
  message: string;
  amount: number;
  fee: number;
  feeType: ZarinpalFeeType;
  suggestedAmount: number;
}

export interface ZarinpalCallbackParams {
  authority: string | null;
  status: string | null;
  isSuccess: boolean;
}

export interface ZarinpalServiceOptions {
  merchantId?: string;
  sandbox?: boolean;
}

interface ZarinpalApiErrorPayload {
  code?: number;
  message?: string;
  validations?: Record<string, string[]> | unknown[];
}

interface ZarinpalApiEnvelope<T> {
  data: T | never[];
  errors: ZarinpalApiErrorPayload | never[];
}

interface RawRequestPaymentData {
  code: number;
  message: string;
  authority: string;
  fee_type: ZarinpalFeeType;
  fee: number;
}

interface RawVerifyPaymentData {
  code: number;
  message: string;
  ref_id: number;
  card_pan: string;
  card_hash: string;
  fee_type: ZarinpalFeeType;
  fee: number;
}

interface RawUnverifiedPaymentItem {
  authority: string;
  amount: number;
  callback_url: string;
  type: string;
  matched: boolean;
  service_version: string;
  fee_type: ZarinpalFeeType;
  fee: number;
  date: string;
}

interface RawUnverifiedPaymentsData {
  code: number;
  message: string;
  authorities: RawUnverifiedPaymentItem[];
}

interface RawReversePaymentData {
  code: number;
  message: string;
}

interface RawInquiryPaymentData {
  code: number;
  message: string;
  status: ZarinpalTransactionStatus;
}

interface RawFeeCalculationData {
  code: number;
  message: string;
  amount: number;
  fee: number;
  fee_type: ZarinpalFeeType;
  suggested_amount: number;
}

export class ZarinpalError extends Error {
  public readonly statusCode: number;
  public readonly errorCode?: number;
  public readonly validations?: Record<string, string[]> | unknown[];

  constructor(
    message: string,
    options: {
      statusCode: number;
      errorCode?: number;
      validations?: Record<string, string[]> | unknown[];
    },
  ) {
    super(message);
    this.name = "ZarinpalError";
    this.statusCode = options.statusCode;
    this.errorCode = options.errorCode;
    this.validations = options.validations;
  }
}

export interface IZarinpalService {
  requestPayment(input: ZarinpalRequestPaymentInput): Promise<ZarinpalRequestPaymentResult>;
  getPaymentUrl(authority: string): string;
  verifyPayment(input: ZarinpalVerifyPaymentInput): Promise<ZarinpalVerifyPaymentResult>;
  getUnverifiedPayments(): Promise<ZarinpalUnverifiedPayment[]>;
  reversePayment(authority: string): Promise<ZarinpalReversePaymentResult>;
  inquiryPayment(authority: string): Promise<ZarinpalInquiryResult>;
  calculateFee(input: ZarinpalFeeCalculationInput): Promise<ZarinpalFeeCalculationResult>;
  parseCallbackParams(
    params: URLSearchParams | Record<string, string | string[] | undefined>,
  ): ZarinpalCallbackParams;
}

function isApiErrorObject(
  errors: ZarinpalApiEnvelope<unknown>["errors"],
): errors is ZarinpalApiErrorPayload {
  return Boolean(errors) && !Array.isArray(errors) && typeof errors === "object";
}

function readQueryParam(
  params: URLSearchParams | Record<string, string | string[] | undefined>,
  key: string,
): string | null {
  if (params instanceof URLSearchParams) {
    return params.get(key);
  }

  const value = params[key];
  if (Array.isArray(value)) {
    return value[0] ?? null;
  }

  return value ?? null;
}

export class ZarinpalService implements IZarinpalService {
  private readonly configuredMerchantId?: string;
  private readonly sandboxOverride?: boolean;

  constructor(options?: ZarinpalServiceOptions) {
    this.configuredMerchantId = options?.merchantId;
    this.sandboxOverride = options?.sandbox;
  }

  public async requestPayment(
    input: ZarinpalRequestPaymentInput,
  ): Promise<ZarinpalRequestPaymentResult> {
    const merchantId = this.getMerchantId();

    paymentLog.debug("Creating Zarinpal payment request", {
      amount: input.amount,
      currency: input.currency,
      sandbox: this.isSandbox(),
    });

    const data = await this.post<RawRequestPaymentData>("/request.json", {
      merchant_id: merchantId,
      amount: input.amount,
      callback_url: input.callbackUrl,
      description: input.description,
      ...(input.currency !== undefined ? { currency: input.currency } : {}),
      ...(input.metadata !== undefined ? { metadata: input.metadata } : {}),
      ...(input.referrerId !== undefined ? { referrer_id: input.referrerId } : {}),
    });

    const paymentUrl = this.getPaymentUrl(data.authority);

    paymentLog.info("Zarinpal payment request created", {
      authority: data.authority,
      feeType: data.fee_type,
      fee: data.fee,
    });

    return {
      code: data.code,
      message: data.message,
      authority: data.authority,
      feeType: data.fee_type,
      fee: data.fee,
      paymentUrl,
    };
  }

  public getPaymentUrl(authority: string): string {
    const baseUrl = this.isSandbox() ? SANDBOX_GATEWAY_BASE_URL : PRODUCTION_GATEWAY_BASE_URL;
    return `${baseUrl}/${encodeURIComponent(authority)}`;
  }

  public async verifyPayment(
    input: ZarinpalVerifyPaymentInput,
  ): Promise<ZarinpalVerifyPaymentResult> {
    const merchantId = this.getMerchantId();

    paymentLog.debug("Verifying Zarinpal payment", {
      authority: input.authority,
      amount: input.amount,
    });

    const data = await this.post<RawVerifyPaymentData>(
      "/verify.json",
      {
        merchant_id: merchantId,
        amount: input.amount,
        authority: input.authority,
      },
      [100, 101],
    );

    const alreadyVerified = data.code === 101;

    paymentLog.info("Zarinpal payment verified", {
      authority: input.authority,
      refId: data.ref_id,
      alreadyVerified,
    });

    return {
      code: data.code,
      message: data.message,
      refId: data.ref_id,
      cardPan: data.card_pan,
      cardHash: data.card_hash,
      feeType: data.fee_type,
      fee: data.fee,
      alreadyVerified,
    };
  }

  public async getUnverifiedPayments(): Promise<ZarinpalUnverifiedPayment[]> {
    const merchantId = this.getMerchantId();

    paymentLog.debug("Fetching unverified Zarinpal payments");

    const data = await this.post<RawUnverifiedPaymentsData>("/unVerified.json", {
      merchant_id: merchantId,
    });

    const authorities = data.authorities ?? [];
    paymentLog.debug("Fetched unverified Zarinpal payments", { count: authorities.length });

    return authorities.map((item) => ({
      authority: item.authority,
      amount: item.amount,
      callbackUrl: item.callback_url,
      type: item.type,
      matched: item.matched,
      serviceVersion: item.service_version,
      feeType: item.fee_type,
      fee: item.fee,
      date: item.date,
    }));
  }

  public async reversePayment(authority: string): Promise<ZarinpalReversePaymentResult> {
    const merchantId = this.getMerchantId();

    paymentLog.debug("Reversing Zarinpal payment", { authority });

    const data = await this.post<RawReversePaymentData>("/reverse.json", {
      merchant_id: merchantId,
      authority,
    });

    paymentLog.info("Zarinpal payment reversed", { authority, code: data.code });

    return {
      code: data.code,
      message: data.message,
    };
  }

  public async inquiryPayment(authority: string): Promise<ZarinpalInquiryResult> {
    const merchantId = this.getMerchantId();

    paymentLog.debug("Inquiring Zarinpal payment status", { authority });

    const data = await this.post<RawInquiryPaymentData>("/inquiry.json", {
      merchant_id: merchantId,
      authority,
    });

    paymentLog.debug("Zarinpal payment status inquired", {
      authority,
      status: data.status,
    });

    return {
      code: data.code,
      message: data.message,
      status: data.status,
    };
  }

  public async calculateFee(
    input: ZarinpalFeeCalculationInput,
  ): Promise<ZarinpalFeeCalculationResult> {
    const merchantId = this.getMerchantId();

    paymentLog.debug("Calculating Zarinpal transaction fee", {
      amount: input.amount,
      currency: input.currency,
    });

    const data = await this.post<RawFeeCalculationData>("/feeCalculation.json", {
      merchant_id: merchantId,
      amount: input.amount,
      ...(input.currency !== undefined ? { currency: input.currency } : {}),
    });

    return {
      code: data.code,
      message: data.message,
      amount: data.amount,
      fee: data.fee,
      feeType: data.fee_type,
      suggestedAmount: data.suggested_amount,
    };
  }

  public parseCallbackParams(
    params: URLSearchParams | Record<string, string | string[] | undefined>,
  ): ZarinpalCallbackParams {
    const authority = readQueryParam(params, "Authority");
    const status = readQueryParam(params, "Status");

    return {
      authority,
      status,
      isSuccess: status === "OK" && Boolean(authority),
    };
  }

  private isSandbox(): boolean {
    if (this.sandboxOverride !== undefined) {
      return this.sandboxOverride;
    }

    return process.env.ZARINPAL_SANDBOX?.toLowerCase() === "true";
  }

  private getApiBaseUrl(): string {
    return this.isSandbox() ? SANDBOX_API_BASE_URL : PRODUCTION_API_BASE_URL;
  }

  private getMerchantId(): string {
    const merchantId = (this.configuredMerchantId ?? process.env.ZARINPAL_MERCHANT_ID)?.trim();
    if (!merchantId) {
      throw new ZarinpalError("شناسه پذیرنده زرین‌پال (ZARINPAL_MERCHANT_ID) پیکربندی نشده است.", {
        statusCode: 500,
      });
    }

    return merchantId;
  }

  private async post<T extends { code: number; message: string }>(
    path: string,
    body: Record<string, unknown>,
    acceptedCodes: number[] = [100],
  ): Promise<T> {
    const url = `${this.getApiBaseUrl()}${path}`;

    let response: Response;
    try {
      response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(body),
        cache: "no-store",
      });
    } catch (error) {
      paymentLog.error("Zarinpal network request failed", error, { path });
      throw new ZarinpalError("برقراری ارتباط با درگاه پرداخت زرین‌پال ناموفق بود.", {
        statusCode: 502,
      });
    }

    const rawText = await response.text();
    let payload: ZarinpalApiEnvelope<T> | null = null;

    if (rawText) {
      try {
        payload = JSON.parse(rawText) as ZarinpalApiEnvelope<T>;
      } catch {
        payload = null;
      }
    }

    const data =
      payload?.data && !Array.isArray(payload.data) && typeof payload.data === "object"
        ? payload.data
        : null;
    const errorInfo = payload && isApiErrorObject(payload.errors) ? payload.errors : undefined;

    if (!response.ok || !data || !acceptedCodes.includes(data.code)) {
      const errorCode = errorInfo?.code ?? data?.code;
      const errorMessage =
        errorInfo?.message ?? data?.message ?? (rawText || response.statusText || "خطای ناشناخته");

      const error = new ZarinpalError(`خطا در درخواست به زرین‌پال: ${errorMessage}`, {
        statusCode: response.status,
        errorCode,
        validations: errorInfo?.validations,
      });

      paymentLog.error("Zarinpal API returned an error response", error, {
        path,
        httpStatus: response.status,
        errorCode,
      });

      throw error;
    }

    return data;
  }
}

export const zarinpalService = new ZarinpalService();
export default zarinpalService;
