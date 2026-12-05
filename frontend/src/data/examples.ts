// Fictional sample messages so people can try Beware. They are sent to the real AI like any other text.
export const EXAMPLES: { label: string; text: string }[] = [
  {
    label: 'Bank account blocked',
    text: 'Dear Customer, your SBI account will be BLOCKED today due to incomplete KYC. To avoid suspension, update your details within 2 hours at http://sbi-kyc-update.co/verify and share the OTP you receive with our executive. Do not ignore this message.',
  },
  {
    label: 'Fake police officer',
    text: 'A man called saying he is Inspector Sharma from the Cyber Crime police. He said a parcel with drugs was found in my name and an arrest warrant will be issued unless I pay Rs 50,000 as a security deposit right now. He told me not to tell my family or anyone because it is a confidential investigation.',
  },
  {
    label: 'Job offer with fee',
    text: 'Congratulations! You have been selected for a Work From Home Data Entry job at Amazon. Earn Rs 30,000 per week. Only 5 seats left! Pay a one-time registration fee of Rs 1,999 today to confirm your place. WhatsApp HR Priya on +91 98xxxxxx21.',
  },
  {
    label: 'Family emergency',
    text: "Hi Mum, it's me. I dropped my phone in water so this is my new number. I'm in trouble and need £800 urgently to pay a bill before 5pm or I'll be in serious trouble. Please don't tell Dad, I'll explain later. Can you send it to this account now? Love you x",
  },
  {
    label: 'Normal message',
    text: 'Hi Grandma! Just reminding you that I will pick you up at 4pm on Sunday for lunch at Aunt Meena\'s house. Let me know if you need anything from the shop. See you soon!',
  },
];

// Fictional call transcripts / descriptions.
export const CALL_EXAMPLES: { label: string; text: string }[] = [
  {
    label: 'Fake RBI officer',
    text: 'Caller: Hello madam, I am calling from the RBI fraud department. Your bank account has been used for suspicious transactions.\nMe: What? I did not do anything.\nCaller: If you do not verify now, your account will be frozen in 10 minutes. Please read me the OTP you just received. Do not disconnect and do not tell anyone, this is a confidential investigation.',
  },
  {
    label: 'Courier + police',
    text: 'A man called saying he was from FedEx. He said a parcel in my name had illegal items in it, and then transferred me to a "Mumbai police officer" who said I must pay a fine of Rs 95,000 today or I would be arrested. He asked me to install AnyDesk on my phone so he could "help" me pay.',
  },
  {
    label: 'Grandchild in trouble',
    text: 'Someone called crying and said "Grandpa, it\'s me! I\'ve been in a car accident and I\'m at the police station. Please don\'t tell Mum and Dad." Then a man who said he was a lawyer came on the phone and asked me to buy £2,000 in gift cards for bail and read him the codes.',
  },
  {
    label: 'Normal clinic call',
    text: "The caller said she was from Dr. Mehta's clinic, reminding me about my appointment on Tuesday at 10am. She said to call the clinic's usual number if I need to change it. She did not ask for any payment or personal details.",
  },
];

// Fictional / example links. They are only checked as text and never opened.
export const LINK_EXAMPLES: { label: string; url: string }[] = [
  { label: 'Fake bank KYC link', url: 'http://sbi-kyc-update.co/verify' },
  { label: 'Misspelled PayPal', url: 'paypa1-secure-login.xyz' },
  { label: 'Hidden bank name', url: 'https://www.hdfcbank.com.secure-verify.top/login' },
  { label: 'Shortened link', url: 'bit.ly/3xYzA9' },
  { label: 'Real Amazon page', url: 'https://www.amazon.in/gp/cart' },
];
