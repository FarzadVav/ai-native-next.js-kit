import pino, { type Logger, type LoggerOptions } from "pino";

export type LogLevel = "trace" | "debug" | "info" | "warn" | "error" | "fatal";

export type LogFeature =
  "app" | "auth" | "db" | "proxy" | "user" | "public" | "admin" | (string & {});

export type LogUser =
  | string
  | {
      id?: string | null;
      phoneNumber?: string | null;
      role?: string | null;
    }
  | null
  | undefined;

export type NormalizedLogUser =
  | string
  | {
      id?: string;
      phoneNumber?: string;
      role?: string;
    };

export interface LogContext {
  feature: LogFeature;
  user?: LogUser;
  [key: string]: unknown;
}

export interface AppLogger {
  debug(message: string, meta?: Record<string, unknown>): void;
  info(message: string, meta?: Record<string, unknown>): void;
  warn(message: string, meta?: Record<string, unknown>): void;
  error(message: string, error?: unknown, meta?: Record<string, unknown>): void;
  withUser(user: LogUser): AppLogger;
}

const DEFAULT_LEVEL: LogLevel = process.env.NODE_ENV === "production" ? "info" : "debug";

const REDACT_PATHS = [
  "code",
  "otp",
  "password",
  "token",
  "secret",
  "authorization",
  "cookie",
  "*.code",
  "*.otp",
  "*.password",
  "*.token",
  "*.secret",
];

function resolveLogLevel(): LogLevel {
  const configured = (process.env.LOG_LEVEL ?? process.env.NEXT_PUBLIC_LOG_LEVEL)?.toLowerCase();
  if (
    configured === "trace" ||
    configured === "debug" ||
    configured === "info" ||
    configured === "warn" ||
    configured === "error" ||
    configured === "fatal"
  ) {
    return configured;
  }

  return DEFAULT_LEVEL;
}

function getIsoTimestamp(): string {
  // Use monotonic performance timing instead of Date.now() so telemetry logs
  // do not trigger Next.js Cache Components / Partial Prerendering sync-IO errors.
  const nowMs = performance.timeOrigin + performance.now();
  return new Date(nowMs).toISOString();
}

function formatLogTimestamp(): string {
  const iso = getIsoTimestamp();
  return typeof window === "undefined" ? `,"time":"${iso}"` : iso;
}

const loggerOptions: LoggerOptions = {
  level: resolveLogLevel(),
  base: undefined,
  timestamp: formatLogTimestamp,
  formatters: {
    level: (label) => ({ level: label }),
  },
  redact: {
    paths: REDACT_PATHS,
    censor: "[REDACTED]",
  },
  serializers: {
    err: pino.stdSerializers.err,
    error: pino.stdSerializers.err,
  },
  browser: {
    asObject: true,
    serialize: true,
  },
};

export const rootLogger: Logger = pino(loggerOptions);

export function normalizeUser(user?: LogUser): NormalizedLogUser {
  if (!user) {
    return "anonymous";
  }

  if (typeof user === "string") {
    const trimmed = user.trim();
    return trimmed || "anonymous";
  }

  const normalized: { id?: string; phoneNumber?: string; role?: string } = {};

  if (user.id) {
    normalized.id = user.id;
  }
  if (user.phoneNumber) {
    normalized.phoneNumber = user.phoneNumber;
  }
  if (user.role) {
    normalized.role = user.role;
  }

  return Object.keys(normalized).length > 0 ? normalized : "anonymous";
}

export function normalizeError(error: unknown): Error | Record<string, unknown> | undefined {
  if (error === undefined || error === null) {
    return undefined;
  }

  if (error instanceof Error) {
    return error;
  }

  if (typeof error === "object") {
    return error as Record<string, unknown>;
  }

  return new Error(String(error));
}

function buildBindings(feature: LogFeature, user?: LogUser) {
  return {
    feature,
    user: normalizeUser(user),
  };
}

function buildContextPayload(context: LogContext, error?: unknown): Record<string, unknown> {
  const { feature, user, ...rest } = context;
  const normalizedErr = normalizeError(error);

  return {
    ...rest,
    ...buildBindings(feature, user),
    ...(normalizedErr !== undefined ? { err: normalizedErr } : {}),
  };
}

function emitLog(
  target: Logger,
  level: "debug" | "info" | "warn",
  message: string,
  meta?: Record<string, unknown>,
) {
  if (meta) {
    target[level](meta, message);
    return;
  }

  target[level](message);
}

function wrapPinoLogger(child: Logger, feature: LogFeature): AppLogger {
  return {
    debug(message, meta) {
      emitLog(child, "debug", message, meta);
    },
    info(message, meta) {
      emitLog(child, "info", message, meta);
    },
    warn(message, meta) {
      emitLog(child, "warn", message, meta);
    },
    error(message, error, meta) {
      const normalizedErr = normalizeError(error);
      const payload = {
        ...meta,
        ...(normalizedErr !== undefined ? { err: normalizedErr } : {}),
      };

      if (Object.keys(payload).length > 0) {
        child.error(payload, message);
        return;
      }

      child.error(message);
    },
    withUser(nextUser) {
      return createLogger(feature, nextUser);
    },
  };
}

/**
 * Creates a feature- and user-scoped Pino logger so every log includes
 * timestamp, feature, user, message, and serialized errors.
 */
export function createLogger(feature: LogFeature, user?: LogUser): AppLogger {
  return wrapPinoLogger(rootLogger.child(buildBindings(feature, user)), feature);
}

export const logging = {
  logger: rootLogger,
  createLogger,
  debug(context: LogContext, message: string) {
    rootLogger.debug(buildContextPayload(context), message);
  },
  info(context: LogContext, message: string) {
    rootLogger.info(buildContextPayload(context), message);
  },
  warn(context: LogContext, message: string) {
    rootLogger.warn(buildContextPayload(context), message);
  },
  error(context: LogContext, message: string, error?: unknown) {
    rootLogger.error(buildContextPayload(context, error), message);
  },
};

export default logging;
