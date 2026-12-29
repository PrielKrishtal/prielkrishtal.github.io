/** A real FilingBot alert, and what the bot does with four filings. Follows the code in the FilingBot repository. */

export interface Replay {
  id: string;
  label: string;
  detail: string;
  /** What happens at each step. Steps after the last one are never reached. */
  steps: string[];
  result: string;
}

/** What the two alert screenshots say, for people who cannot see them. */
export const alertFacts =
  'HIGH SIGNAL, MCHP, BUY $1.9M. Sanghi Steve, President, CEO and Chair of Bd, MICROCHIP TECHNOLOGY INC. Buy: 30,000 shares @ $63.80. Holdings after: 9,490,504 shares. Filed: Dec 21, 2026. 10b5-1 plan: No.';
export const alertReasoning =
  'Why it matters: A top executive made a sizable open-market purchase, indicating confidence in the company’s prospects. The trade was not part of a pre-arranged 10b5-1 plan, enhancing its significance. Lack of recent insider activity slightly tempers the signal.';

export const stepNames = ['Save it', 'Check the rules', 'Ask the LLM'] as const;

export const replays: Replay[] = [
  {
    id: 'microchip',
    label: 'Microchip’s CEO buys Microchip stock',
    detail: 'Real alert, $1.9M',
    steps: [
      'New filing. Saved in PostgreSQL.',
      'Code P, a purchase. No rule settles it, so it goes on.',
      'The LLM rates it HIGH.',
    ],
    result: 'Worth an alert. Sent to Telegram.',
  },
  {
    id: 'microsoft',
    label: 'Microsoft withholds shares',
    detail: 'Real filing from my tests',
    steps: [
      'New filing. Saved in PostgreSQL.',
      'Code F, withheld for tax. A rule marks it as noise.',
    ],
    result: 'Noise. No alert, and no LLM call.',
  },
  {
    id: 'duplicate',
    label: 'Microchip again, sent twice',
    detail: 'Simulated',
    steps: ['Already saved, so it is rejected.'],
    result: 'Dropped. No second alert.',
  },
  {
    id: 'failover',
    label: 'Microchip, main model down',
    detail: 'Simulated',
    steps: [
      'New filing. Saved in PostgreSQL.',
      'Code P, a purchase. No rule settles it, so it goes on.',
      'GPT-OSS 120B refuses, 20B takes it.',
    ],
    result: 'Still rated. The filing is not lost.',
  },
];
