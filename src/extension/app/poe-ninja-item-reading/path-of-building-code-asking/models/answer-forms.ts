export const ANSWER_FORMS = { text: "text", json: "json" } as const;

export type AnswerForm = (typeof ANSWER_FORMS)[keyof typeof ANSWER_FORMS];
