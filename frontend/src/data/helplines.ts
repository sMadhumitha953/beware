// Official places to get help / report scams. Phone links use tel: so one tap starts a call.
export type Region = 'IN' | 'UK' | 'US' | 'OTHER';

export interface HelpItem {
  label: string;
  detail: string;
  tel?: string;
  sms?: string;
  url?: string;
  urgent?: boolean;
}

export const REGIONS: { id: Region; label: string }[] = [
  { id: 'IN', label: 'India' },
  { id: 'UK', label: 'United Kingdom' },
  { id: 'US', label: 'United States' },
  { id: 'OTHER', label: 'Other country' },
];

export const HELPLINES: Record<Region, { lostMoney: HelpItem; items: HelpItem[] }> = {
  IN: {
    lostMoney: {
      label: 'Call 1930 – Cyber Crime Helpline',
      detail: 'Lost money or shared an OTP? Call 1930 straight away. Acting fast can help stop the money.',
      tel: '1930',
      urgent: true,
    },
    items: [
      { label: 'Report online: cybercrime.gov.in', detail: 'National Cyber Crime Reporting Portal.', url: 'https://cybercrime.gov.in' },
      { label: 'Report a fraud call, SMS or WhatsApp (Chakshu)', detail: 'On the government Sanchar Saathi website.', url: 'https://sancharsaathi.gov.in' },
      { label: 'Emergency: 112', detail: 'Only if you are in danger right now.', tel: '112' },
    ],
  },
  UK: {
    lostMoney: {
      label: 'Call 159 – connects you to your bank',
      detail: 'Lost money or shared bank details? Call 159 to reach your bank’s fraud team safely.',
      tel: '159',
      urgent: true,
    },
    items: [
      { label: 'Report Fraud: 0300 123 2040', detail: 'The UK’s official fraud reporting service (England, Wales, N. Ireland).', tel: '03001232040' },
      { label: 'Report online: reportfraud.police.uk', detail: 'Replaced Action Fraud in December 2025.', url: 'https://www.reportfraud.police.uk' },
      { label: 'Forward scam texts to 7726', detail: 'Free. Helps mobile networks block scam numbers.', sms: '7726' },
      { label: 'Scotland: Police Scotland 101', detail: 'For fraud in Scotland.', tel: '101' },
      { label: 'Emergency: 999', detail: 'Only if you are in danger right now.', tel: '999' },
    ],
  },
  US: {
    lostMoney: {
      label: 'Call your bank now',
      detail: 'Lost money or shared bank details? Call the number on the back of your card right away.',
      urgent: true,
    },
    items: [
      { label: 'Report to the FTC: reportfraud.ftc.gov', detail: 'Federal Trade Commission fraud reports.', url: 'https://reportfraud.ftc.gov' },
      { label: 'FBI internet crime: ic3.gov', detail: 'For online scams and money lost.', url: 'https://www.ic3.gov' },
      { label: 'Forward scam texts to 7726', detail: 'Free. Spells “SPAM” and helps carriers block scammers.', sms: '7726' },
      { label: 'Emergency: 911', detail: 'Only if you are in danger right now.', tel: '911' },
    ],
  },
  OTHER: {
    lostMoney: {
      label: 'Call your bank now',
      detail: 'Lost money or shared bank details? Call the number on the back of your card right away.',
      urgent: true,
    },
    items: [{ label: 'Contact your local police', detail: 'Use your country’s official non-emergency police number or website.' }],
  },
};

export function defaultRegion(): Region {
  const saved = localStorage.getItem('beware-region') as Region | null;
  if (saved && saved in HELPLINES) return saved;
  // Time zone is more reliable than language (many phones in India use en-US).
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  if (tz === 'Asia/Kolkata' || tz === 'Asia/Calcutta') return 'IN';
  if (tz === 'Europe/London' || tz === 'Europe/Belfast') return 'UK';
  if (tz.startsWith('America/') && !/Sao_Paulo|Argentina|Mexico|Bogota|Lima|Santiago|Caracas/.test(tz)) return 'US';
  const lang = (navigator.language || '').toLowerCase();
  if (lang.endsWith('-gb') || lang.endsWith('-uk')) return 'UK';
  if (lang.endsWith('-us')) return 'US';
  return 'IN';
}
