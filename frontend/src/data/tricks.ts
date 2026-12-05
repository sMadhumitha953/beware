import type { Technique } from './scenarios';

// Real-world style phrases for each manipulation technique (used on Home and About).
export const TRICK_EXAMPLES: { technique: Technique; quote: string; meaning: string }[] = [
  { technique: 'Urgency', quote: 'Your account will be blocked in 10 minutes.', meaning: 'A fake deadline so you act before you think.' },
  { technique: 'Fear', quote: 'A police case has been registered against you.', meaning: 'A frightening threat to make you panic.' },
  { technique: 'Authority', quote: 'We are calling from RBI.', meaning: 'Pretending to be someone important you trust.' },
  { technique: 'Secrecy', quote: 'Do not tell anyone about this.', meaning: 'Stopping you from asking family for advice.' },
  { technique: 'Emotional manipulation', quote: 'Mum, I’m in trouble, please help me.', meaning: 'Using love and worry so you want to help fast.' },
  { technique: 'Financial pressure', quote: 'Pay ₹1,999 now to claim your prize.', meaning: 'Asking for money, fees or bank details.' },
];
