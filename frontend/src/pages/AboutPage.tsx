import { Brain, EyeOff, HeartHandshake, Lock, ShieldCheck, Volume2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { TECHNIQUE_ICON } from '../components/techniqueIcons';
import { TECHNIQUE_MEANING, type Technique } from '../data/scenarios';
import { TRICK_EXAMPLES } from '../data/tricks';

const POINTS = [
  {
    Icon: Brain,
    title: 'How it works',
    text: 'You paste a message, describe a phone call, or paste a link. For messages and calls, Google’s Gemini AI looks for six psychological manipulation tricks and quotes the exact words used. Links are checked by safety rules, and the AI explains the result in simple words.',
  },
  {
    Icon: Volume2,
    title: 'A calm voice',
    text: 'As soon as the check is finished, a friendly voice reads the warning out loud using your device’s built-in speech. You can pause, stop or replay it at any time.',
  },
  {
    Icon: Lock,
    title: 'Your privacy',
    text: 'We do not save the messages you check, and we do not record their contents in our logs. Please never paste passwords, PINs or OTPs.',
  },
  {
    Icon: EyeOff,
    title: 'What Beware does not do',
    text: 'Beware does not read your texts or WhatsApp, and cannot listen to or record calls. It cannot detect cloned voices. It only checks what you choose to paste, and it never opens links.',
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="rounded-3xl bg-gradient-to-br from-blue-50 to-emerald-50 p-6 ring-1 ring-slate-200 sm:p-8">
        <h1 className="flex items-center gap-3 text-3xl font-bold text-slate-900">
          <ShieldCheck className="h-9 w-9 text-blue-600" aria-hidden /> About Beware
        </h1>
        <p className="mt-3 text-lg text-slate-700">
          Beware is a friendly digital safety assistant for older people, people new to smartphones, and students. It
          doesn&rsquo;t just say &ldquo;scam&rdquo; &mdash; it explains the <strong>psychological tricks</strong> scammers use, so you
          can recognise them next time.
        </p>
        <p className="mt-3 text-lg font-semibold text-emerald-700">Pause. Listen. Stay Safe.</p>
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        {POINTS.map(({ Icon, title, text }) => (
          <div key={title} className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <Icon className="h-7 w-7 text-blue-600" aria-hidden />
            <h2 className="mt-3 text-lg font-bold text-slate-900">{title}</h2>
            <p className="mt-1 text-slate-600">{text}</p>
          </div>
        ))}
      </div>

      <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
        <h2 className="text-xl font-bold text-slate-900">The six psychological tricks Beware detects</h2>
        <p className="mt-1 text-slate-600">Scammers rely on these to make you act before you think. Knowing them is your best protection.</p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {(Object.keys(TECHNIQUE_MEANING) as Technique[]).map((t) => {
            const Icon = TECHNIQUE_ICON[t];
            return (
              <li key={t} className="flex gap-3 rounded-2xl bg-slate-50 p-4">
                <Icon className="mt-0.5 h-6 w-6 shrink-0 text-orange-600" aria-hidden />
                <span>
                  <span className="block font-bold text-slate-900">{t}</span>
                  <span className="text-slate-600">{TECHNIQUE_MEANING[t]}</span>
                  <span className="mt-1 block italic text-slate-800">&ldquo;{TRICK_EXAMPLES.find((e) => e.technique === t)?.quote}&rdquo;</span>
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="rounded-3xl bg-amber-50 p-5 ring-1 ring-amber-200 sm:p-6">
        <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900">
          <HeartHandshake className="h-6 w-6 text-amber-700" aria-hidden /> An important note
        </h2>
        <p className="mt-2 text-slate-800">
          Beware uses AI to spot warning signs. AI can make mistakes and cannot guarantee whether a message is genuine
          or a scam. If you are unsure, contact the organisation using its official phone number or website, and talk
          to someone you trust. If you have already lost money, contact your bank and your local cybercrime helpline
          straight away.
        </p>
      </section>

      <div className="text-center">
        <Link to="/check" className="inline-block rounded-2xl bg-blue-600 px-8 py-4 text-xl font-bold text-white hover:bg-blue-700">
          Check a Message
        </Link>
      </div>
    </div>
  );
}
