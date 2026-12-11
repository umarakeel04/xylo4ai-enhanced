export const solutions = [
  {
    id: 'analytics',
    name: 'Analytics Chat Agent',
    shortName: 'Analytics',
    color: '#c8f47a',
    symbol: '▥',
    description: 'Ask questions about your business data and explore trends in plain language.',
    networkDescription: 'Turn business data into conversational insights.',
  },
  {
    id: 'social-media',
    name: 'Social Media Automation',
    shortName: 'Social media',
    color: '#82e8cc',
    symbol: '✳',
    description: 'Draft content, plan a publishing schedule, and simplify routine social media workflows.',
    networkDescription: 'Simplify content creation and scheduling.',
  },
  {
    id: 'website-chat',
    name: 'Website Chat Agent',
    shortName: 'Website chat',
    color: '#9fc7ff',
    symbol: '◎',
    description: 'Answer visitor questions, guide people to services, and qualify incoming leads.',
    networkDescription: 'Help website visitors find answers.',
  },
  {
    id: 'ecommerce',
    name: 'E-commerce Chat Agent',
    shortName: 'E-commerce',
    color: '#e2c4ff',
    symbol: '◇',
    description: 'Help shoppers discover products, ask about orders, and find customer support.',
    networkDescription: 'Guide shoppers and answer product questions.',
  },
] as const;

export type Solution = (typeof solutions)[number];
export type SolutionId = Solution['id'];
