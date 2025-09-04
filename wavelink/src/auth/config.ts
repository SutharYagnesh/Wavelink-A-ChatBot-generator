import { betterAuth } from "better-auth";
import { customSession } from "better-auth/plugins";

import { authOptions } from "./auth-options";

export const auth = betterAuth({
  ...authOptions,
  plugins: [
    ...(authOptions.plugins ?? []),
    customSession(async ({ user, session }) => {
      return {
        session: {
          expiresAt: session.expiresAt,
          token: session.token,
          userAgent: session.userAgent,
        },
        user: {
          ...user,
        },
      };
    }, authOptions),
  ],
});
