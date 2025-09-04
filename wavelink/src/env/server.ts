import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  server: {
    APP_ENV: z.enum(["development", "production", "preview", "testing"]),
    APP_URL: z.string(),
    DATABASE_URL: z.string(),
    BETTER_AUTH_SECRET: z.string(),
    BETTER_AUTH_URL: z.string(),
    BACKEND_URL: z.string(),
  },

  experimental__runtimeEnv: process.env,
});
