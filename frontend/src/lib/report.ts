import type { AnalysisResult, UrlAnalysis } from './types';

const stamp = () => new Date().toLocaleString();

/** Plain-text report the user can paste into an official reporting form. Built on the device only. */
export function buildMessageReport(r: AnalysisResult, text: string): string {
  const tricks = r.detected_manipulation_tactics.filter((t) => t.detected);
  const s = r.sender_analysis;
  const lines = [
    `SCAM REPORT (prepared with Beware) – ${stamp()}`,
    `Type: Suspicious ${r.source === 'call' ? 'phone call' : 'message'}`,
    `Risk assessment: ${r.risk_level} (${r.risk_score}/100) – ${r.risk_reason}`,
    s.claimed_identity && `Claimed to be: ${s.claimed_identity}`,
    s.what_they_want && `What they asked for: ${s.what_they_want}`,
    tricks.length > 0 && `Manipulation tactics found:\n${tricks.map((t) => `- ${t.technique}: "${t.evidence}"`).join('\n')}`,
    s.threats.length > 0 && `Threats: ${s.threats.join('; ')}`,
    r.link_checks.length > 0 && `Links in the message (not opened): ${r.link_checks.map((l) => l.url).join(', ')}`,
    `\n${r.source === 'call' ? 'What the caller said' : 'Original message'}:\n${text}`,
    `\nAdd here: sender phone number / email, date and time received, and any money or details shared.`,
  ];
  return lines.filter(Boolean).join('\n');
}

export function buildLinkReport(r: UrlAnalysis): string {
  return [
    `SCAM LINK REPORT (prepared with Beware) – ${stamp()}`,
    `Suspicious link (not opened): ${r.url}`,
    `Real website name: ${r.registered_domain || 'unknown'}`,
    `Risk assessment: ${r.risk_level} (${r.risk_score}/100)`,
    r.flags.length > 0 && `Warning signs:\n${r.flags.map((f) => `- ${f.title}`).join('\n')}`,
    `\nAdd here: where you received the link (SMS, WhatsApp, email), the sender, and date/time.`,
  ]
    .filter(Boolean)
    .join('\n');
}

export function shareText(warning: string, level: string): string {
  return `Beware warning (${level} risk): ${warning} I received a suspicious message and wanted to check with you before doing anything.`;
}
