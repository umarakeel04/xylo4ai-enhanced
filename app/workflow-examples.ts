import type { SolutionId } from './solutions';

type Example = {
  prompt: string;
  summary: string;
  details: { label: string; value: string }[];
};

export const workflowExamples: Record<SolutionId, [Example, Example]> = {
  analytics: [
    {
      prompt: 'How did sales change last month?',
      summary: 'October sales rose 12% over September in this sample store. Online orders accounted for most of the increase.',
      details: [
        { label: 'September sales', value: '$25,000' },
        { label: 'October sales', value: '$28,000' },
        { label: 'Online order growth', value: '+16%' },
      ],
    },
    {
      prompt: 'Which channel drove the most revenue?',
      summary: 'The online store led October revenue, accounting for half of the sample store’s sales.',
      details: [
        { label: 'Online store', value: '$14,000' },
        { label: 'Physical retail', value: '$9,000' },
        { label: 'Marketplaces', value: '$5,000' },
      ],
    },
  ],
  'social-media': [
    {
      prompt: 'Draft a post for a product launch.',
      summary: 'Meet the Daypack. With a padded laptop sleeve and space for the essentials, it’s ready for your commute.',
      details: [
        { label: 'Format', value: 'Instagram carousel' },
        { label: 'Creative direction', value: 'Show the bag, sleeve, and front pocket' },
        { label: 'Call to action', value: 'Explore the Daypack' },
      ],
    },
    {
      prompt: 'Plan three posts for launch week.',
      summary: 'Start with a product introduction, follow with a walkthrough, then answer common questions.',
      details: [
        { label: 'Monday', value: 'Product launch carousel' },
        { label: 'Wednesday', value: 'Short packing walkthrough' },
        { label: 'Friday', value: 'Size and care Q&A' },
      ],
    },
  ],
  'website-chat': [
    {
      prompt: 'Can I get help choosing an AI solution?',
      summary: 'Yes. If your team spends time answering the same visitor questions, a Website Chat Agent is a good place to start.',
      details: [
        { label: 'Suggested workflow', value: 'Answer common website questions' },
        { label: 'What to prepare', value: 'Your service pages and existing FAQs' },
        { label: 'Next step', value: 'Discuss a workflow with the team' },
      ],
    },
    {
      prompt: 'What should I bring to a first call?',
      summary: 'Bring one recurring task you’d like to automate and a few examples of how your team handles it today.',
      details: [
        { label: 'Workflow example', value: 'A visitor asks about pricing' },
        { label: 'Current process', value: 'A teammate replies by email' },
        { label: 'Desired result', value: 'An immediate answer or a clear handoff' },
      ],
    },
  ],
  ecommerce: [
    {
      prompt: 'Find a work bag under $90.',
      summary: 'The Daypack fits a 15-inch laptop and comes in at $79 in this sample catalog.',
      details: [
        { label: 'Product', value: 'Daypack' },
        { label: 'Price', value: '$79' },
        { label: 'Capacity', value: '18 L with padded laptop sleeve' },
      ],
    },
    {
      prompt: 'How do I check my order status?',
      summary: 'Use the tracking link in your shipping email. The example below shows what an order update could look like.',
      details: [
        { label: 'Example order', value: 'DP-1024' },
        { label: 'Status', value: 'Shipped' },
        { label: 'Estimated delivery', value: '2–3 business days' },
      ],
    },
  ],
};
