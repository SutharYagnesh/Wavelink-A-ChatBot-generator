export type CreateBotRequest = {
  userId: string;
  botId: string;
  url: string;
};

export type CreateBotResponse = {
  botId: string;
  url: string;
  folder: string;
  message: string;
  status: "PENDING";
};

export type CreateInteractionRequest = {
  userId: string;
  chatId: string;
  question: string; //? This is our system's `query` field in interaction schema. the backend is made to use this field.
};

export type CreateInteractionResponse = {
  chatId: string;
  url: string;
  question: string;
  answer: string; //? This is `interaction` in our interaction schema.
};
