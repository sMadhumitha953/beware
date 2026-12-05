import { AlertTriangle, ShieldAlert, ShieldCheck, ShieldQuestion, type LucideIcon } from 'lucide-react';
import type { RiskLevel } from './types';

export const RISK_STYLE: Record<
  RiskLevel,
  { label: string; plain: string; Icon: LucideIcon; card: string; badge: string; bar: string; icon: string }
> = {
  Low: {
    label: 'Low Risk',
    plain: 'We did not find common warning signs',
    Icon: ShieldCheck,
    card: 'bg-emerald-50 ring-emerald-200',
    badge: 'bg-emerald-600 text-white',
    bar: 'bg-emerald-500',
    icon: 'bg-emerald-100 text-emerald-700',
  },
  Medium: {
    label: 'Medium Risk',
    plain: 'Some warning signs. Please be careful',
    Icon: ShieldQuestion,
    card: 'bg-amber-50 ring-amber-200',
    badge: 'bg-amber-500 text-white',
    bar: 'bg-amber-500',
    icon: 'bg-amber-100 text-amber-700',
  },
  High: {
    label: 'High Risk',
    plain: 'Strong warning signs of a scam',
    Icon: AlertTriangle,
    card: 'bg-orange-50 ring-orange-200',
    badge: 'bg-orange-600 text-white',
    bar: 'bg-orange-500',
    icon: 'bg-orange-100 text-orange-700',
  },
  Critical: {
    label: 'Critical Risk',
    plain: 'Very strong warning signs of a scam',
    Icon: ShieldAlert,
    card: 'bg-red-50 ring-red-200',
    badge: 'bg-red-600 text-white',
    bar: 'bg-red-500',
    icon: 'bg-red-100 text-red-700',
  },
};

export const isHighRisk = (level: RiskLevel) => level === 'High' || level === 'Critical';

/** Added to the spoken warning for high-risk results so people know help is one tap away. */
export const SOS_VOICE_SUFFIX =
  ' If you have already shared any details or sent money, please tap the red S O S, get help now, section on your screen.';
