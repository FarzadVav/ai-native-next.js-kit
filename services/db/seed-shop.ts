import "dotenv/config";
import { count } from "drizzle-orm";

import { db } from "./db";
import { product } from "./schema";
import { createLogger } from "../logging/logging";

const INITIAL_PRODUCTS = [
  {
    id: "prod-starter-pack",
    title: "Starter Pack",
    description: "Simple entry-level package for getting started quickly.",
    price: 50000,
    currency: "IRT" as const,
    isActive: true,
  },
  {
    id: "prod-standard-pack",
    title: "Standard Pack",
    description: "Balanced everyday package with instant order tracking.",
    price: 150000,
    currency: "IRT" as const,
    isActive: true,
  },
  {
    id: "prod-pro-pack",
    title: "Pro Pack",
    description: "Full-featured package with priority processing.",
    price: 350000,
    currency: "IRT" as const,
    isActive: true,
  },
];

async function seedShop() {
  const log = createLogger("db", "system");

  try {
    const [{ total }] = await db.select({ total: count() }).from(product);

    if (total > 0) {
      log.info("Products table already has records; skipping shop seed", { total });
      return;
    }

    await db.insert(product).values(INITIAL_PRODUCTS);
    log.info("Sample shop products seeded successfully", { count: INITIAL_PRODUCTS.length });
  } catch (error) {
    log.error("Failed to seed shop products", error);
    process.exitCode = 1;
  } finally {
    await db.$client.end();
  }
}

void seedShop();
