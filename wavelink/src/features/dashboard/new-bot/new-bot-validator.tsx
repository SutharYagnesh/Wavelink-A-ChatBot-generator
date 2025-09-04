import { z } from "zod";

export const newBotValidator = z.object({
  name: z.string(),
  url: z.string(),
});

export type NewBotValidator = z.infer<typeof newBotValidator>;
