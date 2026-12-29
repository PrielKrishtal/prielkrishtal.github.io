/** Test case ins_01 of the final project: the full sentence, and the parts the teacher model cut from it. */

const parts = [
  { text: 'שלום,', cut: true },
  { text: 'הגשתי תביעה', cut: false },
  { text: 'על תאונה ברכב', cut: true },
  { text: 'לפני שלושה שבועות', cut: false },
  { text: 'ועדיין', cut: true },
  { text: 'לא קיבלתי תשובה.', cut: false },
  { text: 'אפשר לבדוק?', cut: true },
];

export const words = parts.flatMap(({ text, cut }) => text.split(' ').map((word) => ({ word, cut })));

export const english = {
  full: 'Hi, I filed a claim for a car accident three weeks ago and still haven’t heard back. Could you check on it?',
  short: 'I filed a claim three weeks ago, haven’t heard back.',
};
