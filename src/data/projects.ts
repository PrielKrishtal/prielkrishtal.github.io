/** The three projects as the first screen introduces them. */

export const projects = [
  {
    id: 'filingbot',
    name: 'FilingBot',
    summary: 'Reads insider-trade filings day and night and messages me when one matters.',
    link: 'See FilingBot',
  },
  {
    id: 'clarityscan',
    name: 'ClarityScan',
    summary: 'Turns photos of crumpled receipts into clean expense data.',
    link: 'See ClarityScan',
  },
  {
    id: 'final-project',
    name: 'Final project',
    summary: 'Cuts extra words from Hebrew to lower the cost of AI. In progress.',
    link: 'See the final project',
  },
] as const;
