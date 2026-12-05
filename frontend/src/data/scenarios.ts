// Fictional, educational scam scenarios for the practice simulator.
export type Technique =
  | 'Fear'
  | 'Urgency'
  | 'Authority'
  | 'Secrecy'
  | 'Emotional manipulation'
  | 'Financial pressure';

export interface Scenario {
  id: string;
  title: string;
  channel: string;
  sender: string;
  message: string;
  question: string;
  options: Technique[];
  answer: Technique;
  alsoUsed: Technique[];
  why: string;
  redFlags: string[];
  safeAction: string;
}

export const SCENARIOS: Scenario[] = [
  {
    id: 'bank',
    title: 'The “blocked account” text',
    channel: 'SMS',
    sender: 'VK-BANKAL',
    message:
      'ALERT: Your bank account has been temporarily locked due to suspicious activity. It will be permanently closed unless you verify your identity. Click here: bank-secure-verify.info and enter your card PIN.',
    question: 'What is the main trick this message uses to make you act?',
    options: ['Fear', 'Emotional manipulation', 'Secrecy', 'Authority'],
    answer: 'Fear',
    alsoUsed: ['Authority', 'Urgency', 'Financial pressure'],
    why: 'The message tries to scare you with the idea that your account will be closed forever, so you act before thinking. Real banks never ask for your PIN by text or through a link.',
    redFlags: [
      'Threat that your account will be closed',
      'A strange website address that is not your bank’s real website',
      'Asks for your card PIN',
    ],
    safeAction: 'Do not click the link. Call your bank using the number on the back of your card.',
  },
  {
    id: 'police',
    title: 'The “police officer” phone call',
    channel: 'Phone call',
    sender: 'Unknown number',
    message:
      '“This is Officer Raj from the Central Investigation Bureau. Your Aadhaar number has been linked to money laundering. You are under digital arrest. Stay on this video call and do not inform anyone, or your family will also be arrested.”',
    question: 'Which trick stops you from asking anyone for help?',
    options: ['Financial pressure', 'Secrecy', 'Urgency', 'Emotional manipulation'],
    answer: 'Secrecy',
    alsoUsed: ['Authority', 'Fear'],
    why: 'By telling you not to inform anyone, the caller makes sure no family member or friend can warn you that it is a scam. Real police never arrest anyone over a video call, and there is no such thing as a “digital arrest”.',
    redFlags: [
      'Pretends to be a police or government officer',
      'Says you are under “digital arrest”',
      'Tells you not to tell anyone',
    ],
    safeAction: 'Hang up. Tell a family member. If worried, visit your local police station in person.',
  },
  {
    id: 'job',
    title: 'The dream job offer',
    channel: 'WhatsApp',
    sender: '+44 7xxx xxx 019',
    message:
      'Hello! I am Sarah from GlobalTech HR. Your CV was shortlisted for a part-time online job, earn £300 a day liking videos. To activate your account please pay a £49 registration fee today. Only 3 places left!',
    question: 'What is the biggest warning sign in this job offer?',
    options: ['Fear', 'Secrecy', 'Financial pressure', 'Emotional manipulation'],
    answer: 'Financial pressure',
    alsoUsed: ['Urgency', 'Authority'],
    why: 'A real employer pays you; they never ask you to pay to get a job. The promise of easy, high pay plus a fee is a classic job scam.',
    redFlags: [
      'Unexpected job offer you never applied for',
      'Unrealistic pay for very easy work',
      'Asks you to pay a fee',
      '“Only 3 places left” to rush you',
    ],
    safeAction: 'Do not pay anything. Block the number and search for the company’s official website yourself.',
  },
  {
    id: 'family',
    title: 'The “new number” family emergency',
    channel: 'WhatsApp',
    sender: 'Unknown number',
    message:
      'Hi Dad, this is my new number, my old phone broke. I’m really stressed, I need to pay my rent today or I’ll be thrown out. Can you send ₹25,000? I’m so sorry to ask, you’re the only one I can trust ❤️',
    question: 'Which trick is the message mainly using?',
    options: ['Authority', 'Emotional manipulation', 'Fear', 'Secrecy'],
    answer: 'Emotional manipulation',
    alsoUsed: ['Urgency', 'Financial pressure'],
    why: 'The scammer pretends to be your child and uses love and worry so you want to help immediately. Because the number is new, you cannot easily check it is really them.',
    redFlags: [
      'A “new number” claiming to be family',
      'Sudden emergency that needs money today',
      'Emotional words to make you feel responsible',
    ],
    safeAction: 'Call your child on their old, known number, or ask a question only they would know.',
  },
  {
    id: 'govt',
    title: 'The government reward',
    channel: 'Email',
    sender: 'refunds@gov-benefits-claim.com',
    message:
      'Dear Citizen, you are eligible for a Government Energy Rebate of $650. Claim within 24 HOURS or the money will be returned to the treasury. Pay a $4.99 processing fee to release your payment.',
    question: 'Which trick pushes you to act without thinking?',
    options: ['Secrecy', 'Emotional manipulation', 'Urgency', 'Fear'],
    answer: 'Urgency',
    alsoUsed: ['Authority', 'Financial pressure'],
    why: 'The 24-hour deadline is designed to rush you so you don’t stop to check. Real government departments don’t charge a fee to give you money, and they use official government website addresses.',
    redFlags: [
      'Very short deadline',
      'Email address that is not an official government domain',
      'Fee needed to receive money',
    ],
    safeAction: 'Do not pay. Visit the official government website by typing its address yourself.',
  },
];

export const TECHNIQUE_MEANING: Record<Technique, string> = {
  Fear: 'Scaring you with threats, like arrest or losing your money.',
  Urgency: 'Rushing you with deadlines so you don’t stop to think.',
  Authority: 'Pretending to be the police, a bank, the government or a boss.',
  Secrecy: 'Telling you not to talk to family or friends.',
  'Emotional manipulation': 'Using love, worry or guilt, like a fake family emergency.',
  'Financial pressure': 'Asking for money, fees, prizes or your bank details.',
};
