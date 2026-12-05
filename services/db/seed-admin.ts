import "dotenv/config";
import * as v from "valibot";
import { eq } from "drizzle-orm";

import { db } from "./db";
import { user } from "./schema";
import { createLogger } from "../logging/logging";
import { PhoneSchema } from "../../features/user/user.schemas";

function parsePhoneNumberArg(argv: string[]): string | null {
  const args = argv.filter((arg) => arg !== "--");

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];

    if (arg === "--phonenumber") {
      return args[i + 1] ?? null;
    }

    if (arg.startsWith("--phonenumber=")) {
      return arg.slice("--phonenumber=".length);
    }
  }

  return null;
}

async function seedAdmin() {
  const rawPhone = parsePhoneNumberArg(process.argv.slice(2));
  const parsed = v.safeParse(PhoneSchema, { phoneNumber: rawPhone ?? "" });

  if (!parsed.success) {
    const message = parsed.issues[0]?.message ?? "Invalid phone number.";
    createLogger("db", "system").error("Invalid or missing --phonenumber argument", undefined, {
      usage: "pnpm db:seed-admin --phonenumber 09*********",
      reason: message,
    });
    process.exitCode = 1;
    return;
  }

  const { phoneNumber } = parsed.output;
  const log = createLogger("db", phoneNumber);

  try {
    const [existing] = await db
      .select({ id: user.id, role: user.role })
      .from(user)
      .where(eq(user.phoneNumber, phoneNumber))
      .limit(1);

    if (existing) {
      await db
        .update(user)
        .set({ role: "admin", phoneNumberVerified: true })
        .where(eq(user.id, existing.id));

      log.info("Existing user promoted to admin", {
        userId: existing.id,
        previousRole: existing.role,
      });
      return;
    }

    const [created] = await db
      .insert(user)
      .values({
        id: crypto.randomUUID(),
        name: phoneNumber,
        email: `${phoneNumber}@users.example.com`,
        emailVerified: false,
        phoneNumber,
        phoneNumberVerified: true,
        role: "admin",
      })
      .returning({ id: user.id, phoneNumber: user.phoneNumber, role: user.role });

    log.info("Admin user seeded successfully", {
      userId: created.id,
      phoneNumber: created.phoneNumber,
      role: created.role,
    });
  } catch (error) {
    log.error("Failed to seed admin user", error);
    process.exitCode = 1;
  } finally {
    await db.$client.end();
  }
}

void seedAdmin();
