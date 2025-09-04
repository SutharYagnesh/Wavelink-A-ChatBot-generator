import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "./src/db/schema",
  migrations: {
    seed: "bun run src/db/seed.ts",
    path: "./src/db/migrations",
  },
  experimental: {
    studio: true,
  },
});
