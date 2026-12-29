/** A real FilingBot alert, and what the bot does with four filings. Follows the code in the FilingBot repository. */

export interface Replay {
  id: string;
  label: string;
  detail: string;
  /** What happens at each step. Steps after the last one are never reached. */
  steps: string[];
  result: string;
}

/** The parts of a real Telegram alert that the first screen and the FilingBot section both show. */
export const alert = {
  headline: 'MEDIUM SIGNAL · GF — BUY $155.1K',
  owner: 'Saba Capital Management, L.P.',
  role: '10% Owner',
  issuer: 'NEW GERMANY FUND INC',
  trade: 'Buy: 15,042 shares @ $10.31',
  filed: 'Filed: Oct 20, 2026',
};

export const stepNames = ['Save it', 'Check the rules', 'Ask the LLM'] as const;

export const replays: Replay[] = [
  {
    id: 'saba',
    label: 'Saba buys New Germany Fund',
    detail: 'Real alert, $155.1K',
    steps: [
      'New filing. Saved in PostgreSQL.',
      'Code P, a purchase. No rule settles it, so it goes on.',
      'GPT-OSS 120B rates it MEDIUM.',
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
    label: 'Saba again, sent twice',
    detail: 'Simulated',
    steps: ['Already saved, so it is rejected.'],
    result: 'Dropped. No second alert.',
  },
  {
    id: 'failover',
    label: 'Saba, main model down',
    detail: 'Simulated',
    steps: [
      'New filing. Saved in PostgreSQL.',
      'Code P, a purchase. No rule settles it, so it goes on.',
      'GPT-OSS 120B refuses, 20B takes it.',
    ],
    result: 'Still rated. The filing is not lost.',
  },
];
