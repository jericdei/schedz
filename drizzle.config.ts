import { loadEnvConfig } from "@next/env";
import { defineConfig } from "drizzle-kit";

loadEnvConfig(process.cwd());

const databaseUrl =
  process.env.TURSO_CONNECTION_URL ?? process.env.TURSO_DATABASE_URL;

if (!databaseUrl) {
  throw new Error(
    "Missing Turso URL. Set TURSO_CONNECTION_URL (or TURSO_DATABASE_URL).",
  );
}

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle/migrations",
  dialect: "turso",
  dbCredentials: {
    url: databaseUrl,
    authToken: process.env.TURSO_AUTH_TOKEN,
  },
});
