import "dotenv/config";

import { stdin as input, stdout as output } from "node:process";
import readline from "node:readline/promises";

import { TelegramClient } from "teleproto";
import { Logger } from "teleproto/extensions";
import { StringSession } from "teleproto/sessions";

import { createLogger } from "../logging/logging";

const telegramLog = createLogger("telegram", "system");

async function readApiId(rl: readline.Interface): Promise<number> {
  const fromEnv = process.env.TELEGRAM_API_ID?.trim();
  const raw = fromEnv || (await rl.question("TELEGRAM_API_ID (from my.telegram.org): ")).trim();
  const apiId = Number(raw);

  if (!Number.isInteger(apiId) || apiId <= 0) {
    throw new Error("TELEGRAM_API_ID must be a positive integer.");
  }

  return apiId;
}

async function readApiHash(rl: readline.Interface): Promise<string> {
  const fromEnv = process.env.TELEGRAM_API_HASH?.trim();
  const apiHash =
    fromEnv || (await rl.question("TELEGRAM_API_HASH (from my.telegram.org): ")).trim();

  if (!apiHash) {
    throw new Error("TELEGRAM_API_HASH is required.");
  }

  return apiHash;
}

async function main(): Promise<void> {
  const rl = readline.createInterface({ input, output });
  let client: TelegramClient | null = null;

  try {
    const apiId = await readApiId(rl);
    const apiHash = await readApiHash(rl);

    const clientLogger = new Logger();
    clientLogger.setLevel("none" as Parameters<Logger["setLevel"]>[0]);

    client = new TelegramClient(new StringSession(""), apiId, apiHash, {
      connectionRetries: 3,
      baseLogger: clientLogger,
    });

    output.write("\nConnecting to Telegram MTProto...\n");

    await client.start({
      phoneNumber: async () => (await rl.question("Phone number (e.g. +989123456789): ")).trim(),
      password: async () => await rl.question("2FA password (press Enter if none): "),
      phoneCode: async () => (await rl.question("Telegram login code: ")).trim(),
      onError: (err) => {
        telegramLog.error("Telegram login step failed", err);
      },
    });

    const sessionString = client.session.save();

    output.write("\nLogin successful! Add the following to your .env file:\n\n");
    output.write(`TELEGRAM_API_ID=${apiId}\n`);
    output.write(`TELEGRAM_API_HASH=${apiHash}\n`);
    output.write(`TELEGRAM_SESSION=${sessionString}\n\n`);
    output.write("Keep TELEGRAM_SESSION secret and never commit it to git.\n");

    telegramLog.info("Generated Telegram StringSession via CLI script");
  } catch (error) {
    telegramLog.error("Failed to generate Telegram StringSession", error);
    process.exitCode = 1;
  } finally {
    if (client) {
      try {
        await client.disconnect();
      } catch {
        // Ignore disconnect cleanup errors.
      }
    }
    rl.close();
  }
}

void main();
