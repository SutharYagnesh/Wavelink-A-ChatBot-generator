import { z } from "zod";

export const editBotValidator = z.object({
  botId: z.string(),
  name: z.string().min(1, "Name is required"),
});

export type EditBotValidator = z.infer<typeof editBotValidator>;
