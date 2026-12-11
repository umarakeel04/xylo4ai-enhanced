import { HISTORY_LIMIT, QUESTION_LIMIT, type ChatTurn } from '../../demo-chat';
import { solutions } from '../../solutions';
import { getAgentReply } from './agent-replies';

const BODY_LIMIT = 65_536;
const ANSWER_LIMIT = 2000;

function isHistoryTurn(value: unknown): value is ChatTurn {
  if (!value || typeof value !== 'object') return false;
  const { question, answer } = value as Partial<ChatTurn>;
  return typeof question === 'string' && question.length > 0 && question.length <= QUESTION_LIMIT
    && typeof answer === 'string' && answer.length > 0 && answer.length <= ANSWER_LIMIT;
}

export async function POST(request: Request) {
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) {
    return Response.json({ error: 'Expected a JSON question.' }, { status: 415 });
  }
  if (Number(request.headers.get('content-length')) > BODY_LIMIT) {
    return Response.json({ error: 'The conversation is too long.' }, { status: 413 });
  }

  let body: { agent?: unknown; question?: unknown; history?: unknown };
  try {
    const text = await request.text();
    if (new TextEncoder().encode(text).byteLength > BODY_LIMIT) {
      return Response.json({ error: 'The conversation is too long.' }, { status: 413 });
    }
    body = JSON.parse(text);
  } catch {
    return Response.json({ error: 'Could not read the question.' }, { status: 400 });
  }

  const agent = solutions.find(({ id }) => id === body?.agent);
  const question = typeof body?.question === 'string' ? body.question.trim() : '';
  if (!agent || !question || question.length > QUESTION_LIMIT) {
    return Response.json({ error: 'Choose an agent and enter a question up to 1,200 characters.' }, { status: 400 });
  }

  const history = body.history ?? [];
  if (!Array.isArray(history) || history.length > HISTORY_LIMIT || !history.every(isHistoryTurn)) {
    return Response.json({ error: 'The conversation history is invalid.' }, { status: 400 });
  }

  const reply = await getAgentReply(agent, question, history, request.signal);
  return Response.json({ ...reply, answer: reply.answer.slice(0, ANSWER_LIMIT) }, {
    headers: { 'Cache-Control': 'no-store' },
  });
}
