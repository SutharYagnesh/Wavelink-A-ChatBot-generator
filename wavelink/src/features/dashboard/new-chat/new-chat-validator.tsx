import { z } from "zod";

export const newChatvalidator = z.object({
  name: z.string(),
});

export type NewChatValidator = z.infer<typeof newChatvalidator>;
