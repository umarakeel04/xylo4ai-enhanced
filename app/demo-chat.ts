export const QUESTION_LIMIT = 1200;
export const HISTORY_LIMIT = 6;

export type ChatTurn = { question: string; answer: string };
export type ChatReply = { answer: string; mode: 'generated' | 'guided' };
