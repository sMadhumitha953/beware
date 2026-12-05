// The trusted contact is saved ONLY on this device (localStorage). It is never sent to the server.
export interface TrustedContact {
  name: string;
  phone: string;
}

const KEY = 'beware-trusted-contact';

export function loadContact(): TrustedContact | null {
  try {
    const c = JSON.parse(localStorage.getItem(KEY) || 'null');
    return c && typeof c.name === 'string' && typeof c.phone === 'string' ? c : null;
  } catch {
    return null;
  }
}

export function saveContact(c: TrustedContact | null) {
  if (c) localStorage.setItem(KEY, JSON.stringify(c));
  else localStorage.removeItem(KEY);
}

export function cleanPhone(phone: string): string {
  return phone.replace(/[^\d+]/g, '');
}

export function smsHref(phone: string, body: string): string {
  // "?&body=" works on both iOS and Android.
  return `sms:${cleanPhone(phone)}?&body=${encodeURIComponent(body)}`;
}
