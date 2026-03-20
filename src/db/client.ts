import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

const databaseUrl =
  process.env.TURSO_CONNECTION_URL ?? process.env.TURSO_DATABASE_URL;

if (!databaseUrl) {
  throw new Error(
    "Missing Turso URL. Set TURSO_CONNECTION_URL (or TURSO_DATABASE_URL).",
  );
}

export const db = drizzle({
  connection: {
    url: databaseUrl,
    authToken: process.env.TURSO_AUTH_TOKEN,
  },
  schema,
});
