import type { SolutionId } from './solutions';

export type ModelObject =
  | 'database' | 'chart' | 'calendar' | 'document' | 'chat' | 'browser'
  | 'bag' | 'boxes' | 'school' | 'health' | 'house' | 'processor';

type Step = { object: ModelObject; title: string; description: string };
export type ModelSteps = readonly [Step, Step, Step];
export type WorkflowModel = { id: string; name: string; color: string; steps: ModelSteps };

export const benefitModels = [
  {
    id: 'sales', name: 'More sales', color: '#c8f47a',
    steps: [
      { object: 'browser', title: 'Visitor arrives', description: 'A visitor asks about a product or service on your website.' },
      { object: 'chat', title: 'Agent qualifies', description: 'The agent answers common questions and learns what the visitor needs.' },
      { object: 'document', title: 'Sales follows up', description: 'Your team receives the relevant details and can continue the conversation.' },
    ],
  },
  {
    id: 'workload', name: 'Less workload', color: '#82e8cc',
    steps: [
      { object: 'calendar', title: 'Set the brief', description: 'Give the agent your content themes and upcoming dates.' },
      { object: 'processor', title: 'Draft in batches', description: 'The agent drafts several posts from the same brief.' },
      { object: 'document', title: 'Review together', description: 'Your team checks the proposed posts and edits them in one pass.' },
    ],
  },
  {
    id: 'growth', name: 'Faster growth', color: '#e2c4ff',
    steps: [
      { object: 'bag', title: 'Demand rises', description: 'More shoppers arrive during a promotion and ask about products or shipping.' },
      { object: 'chat', title: 'Routine questions', description: 'The shopping agent handles repeated requests using the same product information.' },
      { object: 'document', title: 'Escalate exceptions', description: 'Questions that need judgment go to the customer support team.' },
    ],
  },
  {
    id: 'decisions', name: 'Smarter decisions', color: '#9fc7ff',
    steps: [
      { object: 'document', title: 'Gather sales data', description: 'Start with comparable sales numbers for the same channels and dates.' },
      { object: 'processor', title: 'Compare channels', description: 'Ask the analytics agent which channel changed the most.' },
      { object: 'chart', title: 'Review the result', description: 'Use the comparison to decide which channel to investigate first.' },
    ],
  },
] as const satisfies readonly WorkflowModel[];

export const solutionSteps: Record<SolutionId, ModelSteps> = {
  analytics: [
    { object: 'database', title: 'Business data', description: 'Start with a dataset such as monthly sales or channel revenue.' },
    { object: 'processor', title: 'Ask and compare', description: 'Ask a question such as which channel drove the most revenue.' },
    { object: 'chart', title: 'Read the insight', description: 'Review the comparison and the figures behind the answer.' },
  ],
  'social-media': [
    { object: 'document', title: 'Campaign brief', description: 'Provide the product, audience, and message you want to communicate.' },
    { object: 'processor', title: 'Draft the content', description: 'The agent proposes captions and formats using your brief.' },
    { object: 'calendar', title: 'Review the plan', description: 'Check the drafts and decide what to publish and when.' },
  ],
  'website-chat': [
    { object: 'browser', title: 'Site content', description: 'Service pages and FAQs give the agent information it can use.' },
    { object: 'chat', title: 'Visitor question', description: 'A visitor asks about pricing or needs help finding the right service.' },
    { object: 'document', title: 'Answer or handoff', description: 'The agent explains the next step or gathers context for your team.' },
  ],
  ecommerce: [
    { object: 'boxes', title: 'Store catalog', description: 'Product descriptions, prices, and order information support shopper questions.' },
    { object: 'chat', title: 'Shopping request', description: 'A shopper describes a budget or asks where to check an order.' },
    { object: 'bag', title: 'Product or order help', description: 'The agent suggests a matching item or explains where to find tracking.' },
  ],
};

export const industryModels = [
  {
    id: 'retail', name: 'Retail & e-commerce', color: '#e2c4ff',
    description: 'Product discovery, order support, and marketing.',
    steps: [
      { object: 'bag', title: 'Order placed', description: 'A shopper wants to know where to find their order status.' },
      { object: 'processor', title: 'Find order guidance', description: 'The agent checks the shop’s order and shipping guidance.' },
      { object: 'boxes', title: 'Share tracking steps', description: 'The agent explains how the shopper can find their tracking link.' },
    ],
  },
  {
    id: 'education', name: 'Education', color: '#9fc7ff',
    description: 'Course guidance, student support, and enrollment inquiries.',
    steps: [
      { object: 'school', title: 'Course information', description: 'The school provides program requirements and enrollment dates.' },
      { object: 'chat', title: 'Student asks', description: 'A prospective student asks about prerequisites or how to enroll.' },
      { object: 'document', title: 'Explain enrollment', description: 'The agent points to the relevant course and enrollment steps.' },
    ],
  },
  {
    id: 'healthcare', name: 'Healthcare', color: '#ffb9b0',
    description: 'Appointment scheduling and routine patient support.',
    steps: [
      { object: 'health', title: 'Clinic information', description: 'A clinic supplies its hours, locations, and scheduling guidance.' },
      { object: 'chat', title: 'Booking question', description: 'A patient asks how to book or change an appointment.' },
      { object: 'calendar', title: 'Share booking steps', description: 'The agent directs the patient to the clinic’s booking process.' },
    ],
  },
  {
    id: 'real-estate', name: 'Real estate', color: '#e8cfa1',
    description: 'Lead qualification, property tours, and CRM follow-up.',
    steps: [
      { object: 'house', title: 'Available listings', description: 'An agency provides listings with location, price, and property details.' },
      { object: 'chat', title: 'Buyer preferences', description: 'A buyer shares their budget, location, and property needs.' },
      { object: 'calendar', title: 'Plan a viewing', description: 'The agent collects the details an agent needs to arrange a viewing.' },
    ],
  },
  {
    id: 'manufacturing', name: 'Manufacturing', color: '#c8f47a',
    description: 'Demand forecasting and inventory workflows.',
    steps: [
      { object: 'boxes', title: 'Inventory records', description: 'A team tracks orders, stock levels, and recent demand.' },
      { object: 'processor', title: 'Review demand', description: 'An analytics agent summarizes shifts in demand by item.' },
      { object: 'chart', title: 'Check stock needs', description: 'The team reviews items that may need replenishment.' },
    ],
  },
  {
    id: 'financial-services', name: 'Financial services', color: '#82e8cc',
    description: 'Report automation and risk workflows.',
    steps: [
      { object: 'database', title: 'Reporting data', description: 'A team prepares approved figures for its regular report.' },
      { object: 'processor', title: 'Compare the figures', description: 'The agent assembles totals and notes changes worth reviewing.' },
      { object: 'document', title: 'Review the report', description: 'The team checks the figures before sharing its findings.' },
    ],
  },
] as const satisfies readonly (WorkflowModel & { description: string })[];

export const demoSteps = [
  { object: 'chat', title: 'Question', description: 'Enter a question or choose an example prompt.' },
  { object: 'processor', title: 'Agent', description: 'The selected demo agent is preparing a reply.' },
  { object: 'document', title: 'Reply', description: 'Read the agent’s answer in the conversation.' },
] as const satisfies ModelSteps;
