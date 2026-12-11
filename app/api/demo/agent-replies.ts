import type { ChatReply, ChatTurn } from '../../demo-chat';
import type { Solution, SolutionId } from '../../solutions';
import { workflowExamples } from '../../workflow-examples';

const scopes: Record<SolutionId, string> = {
  analytics: 'Explain business metrics, analyze supplied numbers, and answer questions about the fictional sales data.',
  'social-media': 'Draft social content, adapt copy to a platform or audience, and suggest content schedules. You cannot post or schedule content.',
  'website-chat': 'Answer questions about the four XYLO4AI demo solutions, help visitors choose a workflow, and point to Get in touch for official booking. Do not invent company prices or policies.',
  ecommerce: 'Help with product discovery and order support using the fictional catalog. The Daypack is the only sample product. You cannot access actual orders or inventory.',
};

function sampleReply(id: SolutionId, index: 0 | 1) {
  const { summary, details } = workflowExamples[id][index];
  return [summary, details.map(({ label, value }) => `• ${label}: ${value}`).join('\n')].join('\n\n');
}

function guidedAnswer(id: SolutionId, question: string, history: ChatTurn[]) {
  const examples = workflowExamples[id];
  const normalized = question.toLowerCase().replace(/[?.!]+$/, '');
  if (normalized === examples[0].prompt.toLowerCase().replace(/[?.!]+$/, '')) return sampleReply(id, 0);
  if (normalized === examples[1].prompt.toLowerCase().replace(/[?.!]+$/, '')) return sampleReply(id, 1);

  const previous = history.at(-1)?.question ?? '';
  const context = /^(what about|and\b|how about|can you (expand|elaborate))/i.test(question)
    ? `${previous} ${question}`
    : question;
  const query = context.toLowerCase();

  switch (id) {
    case 'analytics':
      if (/channel|marketplace|physical|retail|contribution|revenue share|\bonline\b/.test(query)) {
        return sampleReply(id, 1);
      }
      if (/sales|revenue|growth|october|september|compare|percent|trend/.test(query)) {
        return sampleReply(id, 0);
      }
      if (/kpi|metric|track|measure/.test(query)) {
        return 'Start with revenue, order count, and average order value. Comparing all three helps you see whether revenue moved because of order volume or basket size.\n\nFor this demo, I can compare October with September or break down October revenue by channel.';
      }
      return 'I can compare the sample store’s September and October sales or break down October revenue by channel. Try asking which channel led sales or how much revenue increased.';

    case 'social-media': {
      if (/plan|schedule|calendar|frequency|cadence|best time/.test(query)) {
        return sampleReply(id, 1);
      }
      if (/draft|write|caption|post|launch|campaign|announce/.test(query)) {
        const platform = ['Instagram', 'LinkedIn', 'Facebook', 'TikTok'].find((name) => query.includes(name.toLowerCase()));
        const topic = question.match(/\b(?:about|for|promoting|announcing)\s+(.{3,100})/i)?.[1]?.replace(/[.?!]+$/, '').trim();
        if (topic) {
          return `Here’s a ${platform ?? 'social media'} post structure for ${topic}:\n\n1. Open with the audience’s main problem or interest.\n2. Share one specific benefit and show it with an example.\n3. End with a clear next step, such as learning more or asking a question.`;
        }
        return sampleReply(id, 0);
      }
      return 'I can help sketch a social post or plan a launch week. Tell me your topic and platform, or ask for a three-post schedule.';
    }

    case 'website-chat':
      if (/book|contact|appointment|email|first call|talk|meeting/.test(query)) {
        return 'Choose “Book a free demo” in the Get in touch section to open XYLO4AI’s official booking page. You can also email xylo4ai@xyloinc.com.\n\nBring one workflow you’d like to improve and a few examples of how your team handles it today.';
      }
      if (/pric|cost|quote|budget/.test(query)) {
        return 'Pricing details aren’t available in this demo. For a quote, use the official booking or email link in Get in touch. It helps to share the workflow, expected usage, and any integrations you need.';
      }
      if (/agent|solution|automat|service|workflow|help|business/.test(query)) {
        return 'XYLO4AI has four solution areas.\n\n• Analytics helps you ask questions about business data.\n• Social media helps draft and plan content.\n• Website chat helps answer visitor questions and qualify leads.\n• E-commerce helps with product discovery and order support.\n\nWhich workflow would you like to improve?';
      }
      return 'I can help you choose an AI solution or find XYLO4AI’s booking and contact details. What would you like to know?';

    case 'ecommerce': {
      if (/return|refund|exchange/.test(query)) {
        return 'This demo doesn’t include a return policy. For a real purchase, check the retailer’s return window, item condition requirements, and refund method before sending it back.';
      }
      if (/track|delivery|shipping|shipped|order|arrival/.test(query)) {
        return sampleReply(id, 1);
      }
      if (/bag|daypack|laptop|catalog|price|budget|recommend|under|capacity/.test(query)) {
        const budget = query.match(/(?:(under|below|less than)|up to|budget(?: of)?)\s*\$?\s*(\d+(?:\.\d+)?)/);
        if (budget) {
          const maximum = Number(budget[2]);
          if (maximum < 79 || (maximum === 79 && budget[1])) {
            return 'The Daypack is $79, so it falls outside that budget. It’s the only item in this sample catalog.';
          }
        }
        return sampleReply(id, 0);
      }
      return 'I can help compare your needs with the sample Daypack or explain how to track an order. What are you shopping for?';
    }
  }
}

type ProviderOutput = {
  output?: {
    type: string;
    content?: { type: string; text?: string }[];
  }[];
};

export async function getAgentReply(
  agent: Solution,
  question: string,
  history: ChatTurn[],
  signal: AbortSignal,
): Promise<ChatReply> {
  const { id } = agent;
  const apiKey = process.env.OPENAI_API_KEY?.trim();

  if (apiKey) {
    const instructions = [
      `You are the ${agent.name} in an independent XYLO4AI website demo. ${scopes[id]}`,
      'Answer the current question and use the conversation for context. Stay within your role and distinguish user-provided information from fictional sample data. You have no access to external accounts, actual orders, live company data, or tools. If information is missing, say so or ask a short follow-up.',
      'Write plain text with short paragraphs or simple bullet points. Keep answers under 200 words.',
      `Fictional examples for reference:\n${sampleReply(id, 0)}\n\n${sampleReply(id, 1)}`,
    ].join('\n\n');
    const input = [
      ...history.flatMap(({ question, answer }) => [
        { role: 'user', content: question },
        { role: 'assistant', content: answer },
      ]),
      { role: 'user', content: question },
    ];

    try {
      const response = await fetch('https://api.openai.com/v1/responses', {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL?.trim() || 'gpt-4.1-mini',
          instructions,
          input,
          max_output_tokens: 600,
          store: false,
        }),
        signal: AbortSignal.any([signal, AbortSignal.timeout(12_000)]),
        cache: 'no-store',
      });

      if (response.ok) {
        const data: ProviderOutput = await response.json();
        const answer = data.output
          ?.filter((item) => item.type === 'message')
          .flatMap((item) => item.content ?? [])
          .filter((part) => part.type === 'output_text' && typeof part.text === 'string')
          .map((part) => part.text)
          .join('\n')
          .trim();
        if (answer) return { answer, mode: 'generated' };
      }
    } catch (error) {
      if (signal.aborted) throw error;
    }
  }

  return { answer: guidedAnswer(id, question, history), mode: 'guided' };
}
