import "dotenv/config";

import { createLogger } from "../logging/logging";

export const AML_THRESHOLD_IRT = 5_000_000;
export const DEFAULT_STAR_PRICE_USD = 0.016;
export const DEFAULT_USD_FALLBACK_IRT = 92_500;
export const MIN_STARS_AMOUNT = 50;
export const MAX_STARS_AMOUNT = 100_000;

const TETHERLAND_API_URL = "https://api.tetherland.com/currencies";
const NOBITEX_STATS_API_URL =
  "https://apiv2.nobitex.ir/market/stats?srcCurrency=usdt&dstCurrency=rls";
const USD_RATE_CACHE_TTL_MS = 60_000;
const USD_FALLBACK_CACHE_TTL_MS = 30_000;
const USD_FETCH_TIMEOUT_MS = 3_000;

const pricingLog = createLogger("pricing", "system");

export type UsdRateSource = "env" | "tetherland" | "nobitex" | "custom-api" | "fallback";

export interface UsdRateResult {
  usdRateIrt: number;
  source: UsdRateSource;
  isFallback: boolean;
  fetchedAt: string;
}

export interface StarsQuoteResult {
  starsAmount: number;
  starPriceUsd: number;
  usdRateIrt: number;
  unitPriceIrt: number;
  totalAmountIrt: number;
  requiresKyc: boolean;
  amlThresholdIrt: number;
  source: UsdRateSource;
  isFallback: boolean;
  quotedAt: string;
}

interface RawTetherlandResponse {
  status?: number;
  data?: {
    currencies?: {
      USDT?: {
        price?: number | string;
      };
    };
  };
}

interface RawNobitexStatsResponse {
  status?: string;
  stats?: {
    "usdt-rls"?: {
      latest?: number | string;
    };
  };
}

export class StarsPricingError extends Error {
  public readonly statusCode: number;

  constructor(message: string, options: { statusCode: number }) {
    super(message);
    this.name = "StarsPricingError";
    this.statusCode = options.statusCode;
  }
}

export interface IStarsPricingService {
  getLiveUsdRateIrt(): Promise<UsdRateResult>;
  getStarsQuote(starsAmount: number): Promise<StarsQuoteResult>;
}

function getIsoTimestamp(): string {
  // Use monotonic performance timing instead of Date.now() for Cache Components compatibility.
  return new Date(performance.timeOrigin + performance.now()).toISOString();
}

function parsePositiveNumber(raw: unknown): number | null {
  const value = typeof raw === "number" ? raw : typeof raw === "string" ? Number(raw) : NaN;
  return Number.isFinite(value) && value > 0 ? value : null;
}

export class StarsPricingService implements IStarsPricingService {
  private cachedRate: { value: UsdRateResult; expiresAtMs: number } | null = null;

  public async getLiveUsdRateIrt(): Promise<UsdRateResult> {
    const envRate = parsePositiveNumber(process.env.USD_RATE_IRT);
    if (envRate !== null) {
      const rounded = Math.round(envRate);
      pricingLog.debug("Using configured USD_RATE_IRT override", { usdRateIrt: rounded });
      return {
        usdRateIrt: rounded,
        source: "env",
        isFallback: false,
        fetchedAt: getIsoTimestamp(),
      };
    }

    const nowMs = performance.now();
    if (this.cachedRate && nowMs < this.cachedRate.expiresAtMs) {
      return this.cachedRate.value;
    }

    const customApiUrl = process.env.USD_RATE_API_URL?.trim();
    if (customApiUrl) {
      const customRate = await this.fetchCustomRate(customApiUrl);
      if (customRate !== null) {
        return this.cacheAndReturn({
          usdRateIrt: customRate,
          source: "custom-api",
          isFallback: false,
          fetchedAt: getIsoTimestamp(),
        });
      }
    }

    const tetherlandRate = await this.fetchTetherlandRate();
    if (tetherlandRate !== null) {
      return this.cacheAndReturn({
        usdRateIrt: tetherlandRate,
        source: "tetherland",
        isFallback: false,
        fetchedAt: getIsoTimestamp(),
      });
    }

    const nobitexRate = await this.fetchNobitexRate();
    if (nobitexRate !== null) {
      return this.cacheAndReturn({
        usdRateIrt: nobitexRate,
        source: "nobitex",
        isFallback: false,
        fetchedAt: getIsoTimestamp(),
      });
    }

    if (process.env.USD_RATE_STRICT?.toLowerCase() === "true") {
      throw new StarsPricingError("امکان استعلام نرخ لحظه‌ای دلار وجود ندارد.", {
        statusCode: 502,
      });
    }

    const fallbackRate = Math.round(
      parsePositiveNumber(process.env.USD_RATE_FALLBACK_IRT) ?? DEFAULT_USD_FALLBACK_IRT,
    );

    pricingLog.warn("Live USD rate endpoints unreachable; using fallback rate", {
      usdRateIrt: fallbackRate,
    });

    return this.cacheAndReturn(
      {
        usdRateIrt: fallbackRate,
        source: "fallback",
        isFallback: true,
        fetchedAt: getIsoTimestamp(),
      },
      USD_FALLBACK_CACHE_TTL_MS,
    );
  }

  private cacheAndReturn(result: UsdRateResult, ttlMs = USD_RATE_CACHE_TTL_MS): UsdRateResult {
    this.cachedRate = {
      value: result,
      expiresAtMs: performance.now() + ttlMs,
    };
    return result;
  }

  public async getStarsQuote(starsAmount: number): Promise<StarsQuoteResult> {
    if (
      !Number.isInteger(starsAmount) ||
      starsAmount < MIN_STARS_AMOUNT ||
      starsAmount > MAX_STARS_AMOUNT
    ) {
      throw new StarsPricingError(
        `تعداد استارز باید عدد صحیح بین ${MIN_STARS_AMOUNT} تا ${MAX_STARS_AMOUNT} باشد.`,
        { statusCode: 400 },
      );
    }

    const starPriceUsd = parsePositiveNumber(process.env.STAR_PRICE_USD) ?? DEFAULT_STAR_PRICE_USD;
    const rate = await this.getLiveUsdRateIrt();
    const unitPriceIrt = Math.max(1, Math.round(rate.usdRateIrt * starPriceUsd));
    const totalAmountIrt = starsAmount * unitPriceIrt;

    const quote: StarsQuoteResult = {
      starsAmount,
      starPriceUsd,
      usdRateIrt: rate.usdRateIrt,
      unitPriceIrt,
      totalAmountIrt,
      requiresKyc: totalAmountIrt > AML_THRESHOLD_IRT,
      amlThresholdIrt: AML_THRESHOLD_IRT,
      source: rate.source,
      isFallback: rate.isFallback,
      quotedAt: rate.fetchedAt,
    };

    pricingLog.info("Stars quote calculated from USD rate", {
      starsAmount: quote.starsAmount,
      usdRateIrt: quote.usdRateIrt,
      unitPriceIrt: quote.unitPriceIrt,
      totalAmountIrt: quote.totalAmountIrt,
      requiresKyc: quote.requiresKyc,
      source: quote.source,
    });

    return quote;
  }

  private async fetchTetherlandRate(): Promise<number | null> {
    try {
      const response = await fetch(TETHERLAND_API_URL, {
        cache: "no-store",
        signal: AbortSignal.timeout(USD_FETCH_TIMEOUT_MS),
      });

      if (!response.ok) {
        return null;
      }

      const payload = (await response.json()) as RawTetherlandResponse;
      const price = parsePositiveNumber(payload.data?.currencies?.USDT?.price);
      if (price === null) {
        return null;
      }

      const rounded = Math.round(price);
      pricingLog.debug("Fetched live USD rate from Tetherland", { usdRateIrt: rounded });
      return rounded;
    } catch (error) {
      pricingLog.debug("Tetherland USD rate fetch failed", {
        reason: error instanceof Error ? error.message : String(error),
      });
      return null;
    }
  }

  private async fetchNobitexRate(): Promise<number | null> {
    try {
      const response = await fetch(NOBITEX_STATS_API_URL, {
        cache: "no-store",
        signal: AbortSignal.timeout(USD_FETCH_TIMEOUT_MS),
      });

      if (!response.ok) {
        return null;
      }

      const payload = (await response.json()) as RawNobitexStatsResponse;
      const priceRls = parsePositiveNumber(payload.stats?.["usdt-rls"]?.latest);
      if (priceRls === null) {
        return null;
      }

      // Nobitex returns USDT/RLS (Rials); convert to Toman (IRT) by dividing by 10.
      const rounded = Math.round(priceRls / 10);
      pricingLog.debug("Fetched live USD rate from Nobitex", { usdRateIrt: rounded });
      return rounded;
    } catch (error) {
      pricingLog.debug("Nobitex USD rate fetch failed", {
        reason: error instanceof Error ? error.message : String(error),
      });
      return null;
    }
  }

  private async fetchCustomRate(url: string): Promise<number | null> {
    try {
      const response = await fetch(url, {
        cache: "no-store",
        signal: AbortSignal.timeout(USD_FETCH_TIMEOUT_MS),
      });

      if (!response.ok) {
        return null;
      }

      const payload = (await response.json()) as Record<string, unknown>;
      const rawRate =
        parsePositiveNumber(payload.usdRateIrt) ??
        parsePositiveNumber(payload.price) ??
        parsePositiveNumber(payload.rate);

      return rawRate !== null ? Math.round(rawRate) : null;
    } catch (error) {
      pricingLog.debug("Custom USD rate fetch failed", {
        url,
        reason: error instanceof Error ? error.message : String(error),
      });
      return null;
    }
  }
}

export const starsPricingService = new StarsPricingService();
export default starsPricingService;
