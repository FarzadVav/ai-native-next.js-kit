import "dotenv/config";

import { createLogger } from "../logging/logging";

const SMS_IR_BASE_URL = "https://api.sms.ir/v1";
const DEFAULT_SANDBOX_TEMPLATE_ID = 123456;
const DEFAULT_OTP_PARAMETER_NAME = "Code";

const smsLog = createLogger("sms", "system");

if (!process.env.SMS_IR_API_KEY) {
  smsLog.warn("SMS_IR_API_KEY environment variable is not configured");
}

export interface SmsIrApiResponse<T> {
  status: number;
  message: string;
  data: T;
}

export interface SmsIrVerifyParameter {
  name: string;
  value: string;
}

export interface SmsIrVerifyInput {
  mobile: string;
  templateId?: number;
  parameters: SmsIrVerifyParameter[];
}

export interface SmsIrVerifyResult {
  messageId: number;
  cost: number;
}

export interface SmsIrBulkInput {
  messageText: string;
  mobiles: string[];
  lineNumber?: number;
  sendDateTime?: number | null;
}

export interface SmsIrLikeToLikeInput {
  messageTexts: string[];
  mobiles: string[];
  lineNumber?: number;
  sendDateTime?: number | null;
}

export interface SmsIrSendBatchResult {
  packId: string;
  messageIds: Array<number | null>;
  cost: number;
}

export interface SmsIrCancelScheduledResult {
  returnedCreditCount: number;
  smsCount: number;
}

export interface SmsIrMessageReport {
  messageId: number;
  mobile: string;
  messageText: string;
  sendDateTime: number;
  lineNumber: number | string;
  cost: number;
  deliveryState: number | null;
  deliveryDateTime: number | null;
}

export interface SmsIrPackSummary {
  packId: string;
  recipientCount: number;
  creationDateTime: number;
}

export interface SmsIrReceivedMessage {
  messageText: string;
  number: number;
  mobile: string;
  receivedDateTime: number;
}

export interface SmsIrPaginationParams {
  pageNumber?: number;
  pageSize?: number;
}

export interface SmsIrArchiveReportParams extends SmsIrPaginationParams {
  fromDate?: number;
  toDate?: number;
}

export class SmsIrError extends Error {
  public readonly statusCode: number;
  public readonly apiStatus?: number;
  public readonly apiMessage?: string;

  constructor(
    message: string,
    options: {
      statusCode: number;
      apiStatus?: number;
      apiMessage?: string;
    },
  ) {
    super(message);
    this.name = "SmsIrError";
    this.statusCode = options.statusCode;
    this.apiStatus = options.apiStatus;
    this.apiMessage = options.apiMessage;
  }
}

export interface ISmsIrService {
  sendVerify(input: SmsIrVerifyInput): Promise<SmsIrVerifyResult>;
  sendVerificationCode(
    mobile: string,
    code: string,
    templateId?: number,
    parameterName?: string,
  ): Promise<SmsIrVerifyResult>;
  sendBulk(input: SmsIrBulkInput): Promise<SmsIrSendBatchResult>;
  sendLikeToLike(input: SmsIrLikeToLikeInput): Promise<SmsIrSendBatchResult>;
  cancelScheduled(packId: string): Promise<SmsIrCancelScheduledResult>;
  getMessageReport(messageId: number): Promise<SmsIrMessageReport>;
  getPackReport(packId: string): Promise<SmsIrMessageReport[]>;
  getPacks(params?: SmsIrPaginationParams): Promise<SmsIrPackSummary[]>;
  getLiveSentReport(params?: SmsIrPaginationParams): Promise<SmsIrMessageReport[]>;
  getArchivedSentReport(params?: SmsIrArchiveReportParams): Promise<SmsIrMessageReport[]>;
  getLatestReceived(count?: number): Promise<SmsIrReceivedMessage[]>;
  getLiveReceived(params?: SmsIrPaginationParams): Promise<SmsIrReceivedMessage[]>;
  getArchivedReceived(params?: SmsIrArchiveReportParams): Promise<SmsIrReceivedMessage[]>;
  getCredit(): Promise<number>;
  getLines(): Promise<number[]>;
}

type RequestOptions = {
  method: "GET" | "POST" | "DELETE";
  path: string;
  query?: Record<string, number | string | undefined>;
  body?: unknown;
  user?: string;
};

function parsePositiveIntEnv(value: string | undefined): number | undefined {
  if (!value) {
    return undefined;
  }

  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined;
}

export class SmsIrService implements ISmsIrService {
  private readonly baseUrl: string;

  constructor(baseUrl: string = SMS_IR_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  public async sendVerify(input: SmsIrVerifyInput): Promise<SmsIrVerifyResult> {
    const templateId = this.resolveVerifyTemplateId(input.templateId);
    const log = createLogger("sms", input.mobile);

    log.debug("Sending SMS.ir verify message", {
      templateId,
      parameterNames: input.parameters.map((parameter) => parameter.name),
    });

    const data = await this.request<SmsIrVerifyResult>({
      method: "POST",
      path: "/send/verify",
      user: input.mobile,
      body: {
        mobile: input.mobile,
        templateId,
        parameters: input.parameters,
      },
    });

    log.info("SMS.ir verify message sent", {
      templateId,
      messageId: data.messageId,
      cost: data.cost,
    });

    return data;
  }

  public async sendVerificationCode(
    mobile: string,
    code: string,
    templateId?: number,
    parameterName?: string,
  ): Promise<SmsIrVerifyResult> {
    const resolvedParamName =
      parameterName ?? process.env.SMS_IR_OTP_PARAMETER_NAME ?? DEFAULT_OTP_PARAMETER_NAME;

    return this.sendVerify({
      mobile,
      templateId,
      parameters: [{ name: resolvedParamName, value: code }],
    });
  }

  public async sendBulk(input: SmsIrBulkInput): Promise<SmsIrSendBatchResult> {
    const lineNumber = this.resolveLineNumber(input.lineNumber);
    smsLog.debug("Sending SMS.ir bulk message", {
      recipientCount: input.mobiles.length,
      lineNumber,
      scheduled: Boolean(input.sendDateTime),
    });

    const data = await this.request<SmsIrSendBatchResult>({
      method: "POST",
      path: "/send/bulk",
      body: {
        lineNumber,
        messageText: input.messageText,
        mobiles: input.mobiles,
        sendDateTime: input.sendDateTime ?? null,
      },
    });

    smsLog.info("SMS.ir bulk message submitted", {
      packId: data.packId,
      recipientCount: input.mobiles.length,
      cost: data.cost,
    });

    return data;
  }

  public async sendLikeToLike(input: SmsIrLikeToLikeInput): Promise<SmsIrSendBatchResult> {
    if (input.messageTexts.length !== input.mobiles.length) {
      throw new SmsIrError("messageTexts and mobiles arrays must have the same length", {
        statusCode: 400,
      });
    }

    const lineNumber = this.resolveLineNumber(input.lineNumber);
    smsLog.debug("Sending SMS.ir like-to-like message", {
      recipientCount: input.mobiles.length,
      lineNumber,
      scheduled: Boolean(input.sendDateTime),
    });

    const data = await this.request<SmsIrSendBatchResult>({
      method: "POST",
      path: "/send/likeToLike",
      body: {
        lineNumber,
        messageTexts: input.messageTexts,
        mobiles: input.mobiles,
        sendDateTime: input.sendDateTime ?? null,
      },
    });

    smsLog.info("SMS.ir like-to-like message submitted", {
      packId: data.packId,
      recipientCount: input.mobiles.length,
      cost: data.cost,
    });

    return data;
  }

  public async cancelScheduled(packId: string): Promise<SmsIrCancelScheduledResult> {
    smsLog.debug("Cancelling scheduled SMS.ir pack", { packId });

    const data = await this.request<SmsIrCancelScheduledResult>({
      method: "DELETE",
      path: `/send/scheduled/${encodeURIComponent(packId)}`,
    });

    smsLog.info("Scheduled SMS.ir pack cancelled", {
      packId,
      returnedCreditCount: data.returnedCreditCount,
      smsCount: data.smsCount,
    });

    return data;
  }

  public async getMessageReport(messageId: number): Promise<SmsIrMessageReport> {
    return this.request<SmsIrMessageReport>({
      method: "GET",
      path: `/send/${encodeURIComponent(String(messageId))}`,
    });
  }

  public async getPackReport(packId: string): Promise<SmsIrMessageReport[]> {
    return this.request<SmsIrMessageReport[]>({
      method: "GET",
      path: `/send/pack/${encodeURIComponent(packId)}`,
    });
  }

  public async getPacks(params?: SmsIrPaginationParams): Promise<SmsIrPackSummary[]> {
    return this.request<SmsIrPackSummary[]>({
      method: "GET",
      path: "/send/pack",
      query: {
        pageNumber: params?.pageNumber,
        pageSize: params?.pageSize,
      },
    });
  }

  public async getLiveSentReport(params?: SmsIrPaginationParams): Promise<SmsIrMessageReport[]> {
    return this.request<SmsIrMessageReport[]>({
      method: "GET",
      path: "/send/live",
      query: {
        pageNumber: params?.pageNumber,
        pageSize: params?.pageSize,
      },
    });
  }

  public async getArchivedSentReport(
    params?: SmsIrArchiveReportParams,
  ): Promise<SmsIrMessageReport[]> {
    return this.request<SmsIrMessageReport[]>({
      method: "GET",
      path: "/send/archive",
      query: {
        fromDate: params?.fromDate,
        toDate: params?.toDate,
        pageNumber: params?.pageNumber,
        pageSize: params?.pageSize,
      },
    });
  }

  public async getLatestReceived(count?: number): Promise<SmsIrReceivedMessage[]> {
    return this.request<SmsIrReceivedMessage[]>({
      method: "GET",
      path: "/receive/latest",
      query: { count },
    });
  }

  public async getLiveReceived(params?: SmsIrPaginationParams): Promise<SmsIrReceivedMessage[]> {
    return this.request<SmsIrReceivedMessage[]>({
      method: "GET",
      path: "/receive/live",
      query: {
        pageNumber: params?.pageNumber,
        pageSize: params?.pageSize,
      },
    });
  }

  public async getArchivedReceived(
    params?: SmsIrArchiveReportParams,
  ): Promise<SmsIrReceivedMessage[]> {
    return this.request<SmsIrReceivedMessage[]>({
      method: "GET",
      path: "/receive/archive",
      query: {
        fromDate: params?.fromDate,
        toDate: params?.toDate,
        pageNumber: params?.pageNumber,
        pageSize: params?.pageSize,
      },
    });
  }

  public async getCredit(): Promise<number> {
    return this.request<number>({
      method: "GET",
      path: "/credit",
    });
  }

  public async getLines(): Promise<number[]> {
    return this.request<number[]>({
      method: "GET",
      path: "/line",
    });
  }

  private getApiKey(): string {
    const apiKey = process.env.SMS_IR_API_KEY?.trim();
    if (!apiKey) {
      throw new SmsIrError("SMS_IR_API_KEY environment variable is not configured", {
        statusCode: 500,
      });
    }
    return apiKey;
  }

  private resolveVerifyTemplateId(explicitTemplateId?: number): number {
    if (explicitTemplateId !== undefined) {
      return explicitTemplateId;
    }

    const envTemplateId = parsePositiveIntEnv(
      process.env.SMS_IR_VERIFY_TEMPLATE_ID ?? process.env.SMS_IR_TEMPLATE_ID,
    );

    if (envTemplateId !== undefined) {
      return envTemplateId;
    }

    smsLog.warn("SMS_IR_VERIFY_TEMPLATE_ID is not set; falling back to SMS.ir sandbox template", {
      templateId: DEFAULT_SANDBOX_TEMPLATE_ID,
    });
    return DEFAULT_SANDBOX_TEMPLATE_ID;
  }

  private resolveLineNumber(explicitLineNumber?: number): number {
    if (explicitLineNumber !== undefined) {
      return explicitLineNumber;
    }

    const envLineNumber = parsePositiveIntEnv(process.env.SMS_IR_LINE_NUMBER);
    if (envLineNumber !== undefined) {
      return envLineNumber;
    }

    throw new SmsIrError(
      "SMS.ir lineNumber is required; pass lineNumber or configure SMS_IR_LINE_NUMBER",
      { statusCode: 400 },
    );
  }

  private buildUrl(path: string, query?: Record<string, number | string | undefined>): string {
    const url = new URL(`${this.baseUrl}${path}`);

    if (query) {
      for (const [key, value] of Object.entries(query)) {
        if (value !== undefined) {
          url.searchParams.set(key, String(value));
        }
      }
    }

    return url.toString();
  }

  private async request<T>({ method, path, query, body, user }: RequestOptions): Promise<T> {
    const log = createLogger("sms", user ?? "system");
    const apiKey = this.getApiKey();
    const url = this.buildUrl(path, query);

    let response: Response;
    try {
      response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "x-api-key": apiKey,
        },
        body: body !== undefined ? JSON.stringify(body) : undefined,
        cache: "no-store",
      });
    } catch (error) {
      log.error("SMS.ir network request failed", error, { method, path });
      throw new SmsIrError("Failed to connect to SMS.ir service", { statusCode: 502 });
    }

    const rawText = await response.text();
    let payload: SmsIrApiResponse<T> | null = null;

    if (rawText) {
      try {
        payload = JSON.parse(rawText) as SmsIrApiResponse<T>;
      } catch {
        payload = null;
      }
    }

    if (!response.ok || !payload || payload.status !== 1) {
      const apiStatus = payload?.status;
      const apiMessage = payload?.message ?? (rawText || response.statusText);
      const error = new SmsIrError(`SMS.ir API request failed: ${apiMessage}`, {
        statusCode: response.status,
        apiStatus,
        apiMessage,
      });

      log.error("SMS.ir API returned an error response", error, {
        method,
        path,
        httpStatus: response.status,
        apiStatus,
      });

      throw error;
    }

    return payload.data;
  }
}

export const smsIrService = new SmsIrService();
export default smsIrService;
