import "dotenv/config";

import { Api, TelegramClient } from "teleproto";
import { StringSession } from "teleproto/sessions";
import { Logger } from "teleproto/extensions";

import { createLogger } from "../logging/logging";

const telegramLog = createLogger("telegram", "system");

const TELEGRAM_USERNAME_REGEX = /^[a-zA-Z][a-zA-Z0-9_]{4,31}$/;

export type TelegramLookupSource = "mtproto" | "sandbox";

export interface TelegramAccountProfile {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  fullName: string;
  isVerified: boolean;
  isPremium: boolean;
  isBot: boolean;
  photoDataUrl: string | null;
  source: TelegramLookupSource;
}

export class TelegramMtprotoError extends Error {
  public readonly statusCode: number;
  public readonly code?: string;

  constructor(message: string, options: { statusCode: number; code?: string }) {
    super(message);
    this.name = "TelegramMtprotoError";
    this.statusCode = options.statusCode;
    this.code = options.code;
  }
}

export interface ITelegramMtprotoService {
  resolveUsername(rawUsername: string): Promise<TelegramAccountProfile>;
}

function normalizeUsername(rawUsername: string): string {
  const cleaned = rawUsername.trim().replace(/^@+/, "");
  if (!TELEGRAM_USERNAME_REGEX.test(cleaned)) {
    throw new TelegramMtprotoError("فرمت آیدی تلگرام معتبر نیست.", {
      statusCode: 400,
      code: "INVALID_USERNAME",
    });
  }
  return cleaned;
}

function buildSandboxProfile(username: string): TelegramAccountProfile {
  const lower = username.toLowerCase();
  if (lower === "notfound" || lower === "nonexistent" || lower === "invalid_user") {
    throw new TelegramMtprotoError(`کاربر تلگرام با آیدی @${username} یافت نشد.`, {
      statusCode: 404,
      code: "USERNAME_NOT_OCCUPIED",
    });
  }

  let hash = 0;
  for (let i = 0; i < lower.length; i += 1) {
    hash = (hash * 31 + lower.charCodeAt(i)) >>> 0;
  }

  const syntheticId = String(1_000_000_000 + (hash % 8_000_000_000));
  const prettyTokens = username
    .split("_")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1));

  const firstName = prettyTokens[0] ?? username;
  const lastName = prettyTokens.slice(1).join(" ");
  const fullName = [firstName, lastName].filter(Boolean).join(" ") || `@${username}`;

  return {
    id: syntheticId,
    username: `@${username}`,
    firstName,
    lastName,
    fullName,
    isVerified: false,
    isPremium: hash % 2 === 0,
    isBot: lower.endsWith("bot"),
    photoDataUrl: null,
    source: "sandbox",
  };
}

export class TelegramMtprotoService implements ITelegramMtprotoService {
  public async resolveUsername(rawUsername: string): Promise<TelegramAccountProfile> {
    const username = normalizeUsername(rawUsername);
    const credentials = this.readMtprotoCredentials();

    if (!credentials) {
      if (this.shouldAllowSandboxFallback()) {
        telegramLog.warn("MTProto credentials not configured; using sandbox username lookup", {
          username: `@${username}`,
        });
        return buildSandboxProfile(username);
      }

      throw new TelegramMtprotoError(
        "سرویس استعلام MTProto تلگرام پیکربندی نشده است (TELEGRAM_API_ID / TELEGRAM_API_HASH / TELEGRAM_SESSION).",
        { statusCode: 500, code: "MTPROTO_NOT_CONFIGURED" },
      );
    }

    const clientLogger = new Logger();
    clientLogger.setLevel("none" as Parameters<Logger["setLevel"]>[0]);
    const client = new TelegramClient(
      new StringSession(credentials.session),
      credentials.apiId,
      credentials.apiHash,
      {
        connectionRetries: 2,
        baseLogger: clientLogger,
      },
    );

    try {
      await client.connect();

      const resolved = await client.invoke(
        new Api.contacts.ResolveUsername({
          username,
        }),
      );

      const resolvedPeer = resolved.peer;
      if (!(resolvedPeer instanceof Api.PeerUser)) {
        throw new TelegramMtprotoError(
          `آیدی @${username} متعلق به یک حساب کاربری شخصی تلگرام نیست.`,
          { statusCode: 400, code: "NOT_A_USER" },
        );
      }

      const targetUserId = resolvedPeer.userId.toString();
      const targetUser = resolved.users.find(
        (item): item is Api.User => item instanceof Api.User && item.id.toString() === targetUserId,
      );

      if (!targetUser || targetUser.deleted) {
        throw new TelegramMtprotoError(`حساب کاربری تلگرام برای @${username} یافت نشد.`, {
          statusCode: 404,
          code: "USER_NOT_FOUND",
        });
      }

      let photoDataUrl: string | null = null;
      if (targetUser.photo && !(targetUser.photo instanceof Api.UserProfilePhotoEmpty)) {
        try {
          const downloaded = await client.downloadProfilePhoto(targetUser, { isBig: false });
          if (Buffer.isBuffer(downloaded) && downloaded.length > 0) {
            photoDataUrl = `data:image/jpeg;base64,${downloaded.toString("base64")}`;
          }
        } catch (photoError) {
          telegramLog.debug("Could not download Telegram profile photo", {
            username: `@${username}`,
            reason: photoError instanceof Error ? photoError.message : String(photoError),
          });
        }
      }

      const firstName = targetUser.firstName?.trim() ?? "";
      const lastName = targetUser.lastName?.trim() ?? "";
      const resolvedUsername = targetUser.username ? `@${targetUser.username}` : `@${username}`;
      const fullName = [firstName, lastName].filter(Boolean).join(" ") || resolvedUsername;

      const profile: TelegramAccountProfile = {
        id: targetUser.id.toString(),
        username: resolvedUsername,
        firstName,
        lastName,
        fullName,
        isVerified: Boolean(targetUser.verified),
        isPremium: Boolean(targetUser.premium),
        isBot: Boolean(targetUser.bot),
        photoDataUrl,
        source: "mtproto",
      };

      telegramLog.info("Resolved Telegram username via MTProto", {
        telegramUserId: profile.id,
        username: profile.username,
        isPremium: profile.isPremium,
        isBot: profile.isBot,
      });

      return profile;
    } catch (error) {
      if (error instanceof TelegramMtprotoError) {
        throw error;
      }

      const rawMessage = error instanceof Error ? error.message : String(error);
      if (rawMessage.includes("USERNAME_NOT_OCCUPIED") || rawMessage.includes("USERNAME_INVALID")) {
        throw new TelegramMtprotoError(`آیدی تلگرام @${username} پیدا نشد یا معتبر نیست.`, {
          statusCode: 404,
          code: "USERNAME_NOT_OCCUPIED",
        });
      }

      telegramLog.error("Telegram MTProto username lookup failed", error, {
        username: `@${username}`,
      });

      throw new TelegramMtprotoError(
        "خطا در استعلام آیدی تلگرام از طریق MTProto. لطفاً دوباره تلاش کنید.",
        { statusCode: 502, code: "MTPROTO_LOOKUP_FAILED" },
      );
    } finally {
      try {
        await client.disconnect();
      } catch {
        // Ignore disconnect cleanup errors.
      }
    }
  }

  private readMtprotoCredentials(): { apiId: number; apiHash: string; session: string } | null {
    const apiIdRaw = process.env.TELEGRAM_API_ID?.trim();
    const apiHash = process.env.TELEGRAM_API_HASH?.trim();
    const session = process.env.TELEGRAM_SESSION?.trim();

    if (!apiIdRaw || !apiHash || !session) {
      return null;
    }

    const apiId = Number(apiIdRaw);
    if (!Number.isInteger(apiId) || apiId <= 0) {
      return null;
    }

    return { apiId, apiHash, session };
  }

  private shouldAllowSandboxFallback(): boolean {
    const sandboxFlag = process.env.TELEGRAM_MTPROTO_SANDBOX?.toLowerCase();
    if (sandboxFlag === "true") {
      return true;
    }
    if (sandboxFlag === "false") {
      return false;
    }

    return process.env.NODE_ENV !== "production";
  }
}

export const telegramMtprotoService = new TelegramMtprotoService();
export default telegramMtprotoService;
