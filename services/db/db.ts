import "dotenv/config";
import { defineRelations } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";

import * as schema from "./schema";
import { createLogger } from "../logging/logging";

const dbLog = createLogger("db", "system");

if (!process.env.DATABASE_URL) {
  dbLog.error("DATABASE_URL environment variable is not configured");
}

export const relations = defineRelations(schema, (r) => ({
  user: {
    sessions: r.many.session({
      from: r.user.id,
      to: r.session.userId,
    }),
    accounts: r.many.account({
      from: r.user.id,
      to: r.account.userId,
    }),
  },
  session: {
    user: r.one.user({
      from: r.session.userId,
      to: r.user.id,
    }),
  },
  account: {
    user: r.one.user({
      from: r.account.userId,
      to: r.user.id,
    }),
  },
}));

export const db = drizzle(process.env.DATABASE_URL!, { relations });

db.$client.on("error", (error) => {
  dbLog.error("Unexpected PostgreSQL pool error", error);
});

dbLog.debug("PostgreSQL Drizzle client initialized");
