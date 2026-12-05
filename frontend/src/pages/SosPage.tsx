import { HeartHandshake } from 'lucide-react';
import { SosPanel } from '../components/SosPanel';

const STEPS = [
  'Stop replying to the person. Do not send any more money or codes.',
  'If you shared bank details, an OTP or sent money, call your bank or the helpline below right now.',
  'Change any password you shared, starting with your email and banking.',
  'Keep the messages, numbers and receipts. They help when you report it.',
  'Tell someone you trust. Scams happen to clever, careful people every day.',
];

export default function SosPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Need help right now?</h1>
        <p className="mt-2 text-lg text-slate-600">Take a deep breath. Follow these steps one at a time.</p>
      </div>

      <ol className="space-y-3">
        {STEPS.map((s, i) => (
          <li key={s} className="flex gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-blue-600 font-bold text-white">{i + 1}</span>
            <span className="text-lg text-slate-800">{s}</span>
          </li>
        ))}
      </ol>

      <SosPanel expanded share="I think I may have been targeted by a scam. Can you help me, please?" />

      <p className="flex items-center gap-2 text-lg font-semibold text-emerald-800">
        <HeartHandshake className="h-6 w-6" aria-hidden /> Asking for help is the smart thing to do.
      </p>
    </div>
  );
}
