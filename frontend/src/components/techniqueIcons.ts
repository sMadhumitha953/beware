import { Banknote, EyeOff, HeartCrack, Landmark, Siren, Timer, type LucideIcon } from 'lucide-react';

export const TECHNIQUE_ICON: Record<string, LucideIcon> = {
  Fear: Siren,
  Urgency: Timer,
  Authority: Landmark,
  Secrecy: EyeOff,
  'Emotional manipulation': HeartCrack,
  'Financial pressure': Banknote,
};

export const TECHNIQUE_PLAIN: Record<string, string> = {
  Fear: 'Trying to scare you',
  Urgency: 'Rushing you',
  Authority: 'Pretending to be important',
  Secrecy: 'Asking you to keep it secret',
  'Emotional manipulation': 'Playing with your feelings',
  'Financial pressure': 'Asking for money or details',
};

/** Colour code per technique, used for highlights, chips and the profile grid. */
export const TECHNIQUE_COLOR: Record<string, { mark: string; chip: string; bar: string; ring: string; text: string }> = {
  Fear: { mark: 'bg-rose-100 decoration-rose-500', chip: 'bg-rose-100 text-rose-800', bar: 'bg-rose-500', ring: 'ring-rose-300', text: 'text-rose-700' },
  Urgency: { mark: 'bg-amber-100 decoration-amber-500', chip: 'bg-amber-100 text-amber-800', bar: 'bg-amber-500', ring: 'ring-amber-300', text: 'text-amber-700' },
  Authority: { mark: 'bg-indigo-100 decoration-indigo-500', chip: 'bg-indigo-100 text-indigo-800', bar: 'bg-indigo-500', ring: 'ring-indigo-300', text: 'text-indigo-700' },
  Secrecy: { mark: 'bg-violet-100 decoration-violet-500', chip: 'bg-violet-100 text-violet-800', bar: 'bg-violet-500', ring: 'ring-violet-300', text: 'text-violet-700' },
  'Emotional manipulation': { mark: 'bg-pink-100 decoration-pink-500', chip: 'bg-pink-100 text-pink-800', bar: 'bg-pink-500', ring: 'ring-pink-300', text: 'text-pink-700' },
  'Financial pressure': { mark: 'bg-cyan-100 decoration-cyan-600', chip: 'bg-cyan-100 text-cyan-800', bar: 'bg-cyan-600', ring: 'ring-cyan-300', text: 'text-cyan-700' },
};

export const INTENSITY_LEVEL: Record<string, number> = { none: 0, mild: 1, moderate: 2, strong: 3 };
export const INTENSITY_LABEL: Record<string, string> = { none: 'Not found', mild: 'Mild', moderate: 'Moderate', strong: 'Strong' };
