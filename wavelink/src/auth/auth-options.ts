import { type BetterAuthOptions } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";

import db from "@/db";
import { env } from "@/env/server";

export const authOptions = {
  appName: "Wavelink",
  database: prismaAdapter(db, {
    provider: "postgresql",
  }),
  trustedOrigins: async (req) => {
    return [env.APP_URL, "http://localhost:3000"];
  },
  secret: env.APP_URL,
  emailVerification: {
    sendOnSignUp: true,
    expiresIn: 60 * 60,
    autoSignInAfterVerification: true,
  },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 24,
    autoSignIn: true,
    requireEmailVerification: false,
  },
  account: {
    accountLinking: {
      enabled: false,
    },
  },
  plugins: [nextCookies()],
} satisfies BetterAuthOptions;
