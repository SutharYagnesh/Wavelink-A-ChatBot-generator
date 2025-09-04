import { z } from "zod";

export const loginFormValidator = z.object({
  email: z.email({ message: "Invalid email address" }),
  password: z.string().min(1, { message: "Password is required" }),
});

export type LoginFormValidator = z.infer<typeof loginFormValidator>;
