import { ArrowRight, Brain, Gamepad2, Globe, MessageSquareText, PhoneCall } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Logo } from '../components/Logo';
import { ModeToggle } from '../components/ModeToggle';
import { TECHNIQUE_COLOR, TECHNIQUE_ICON } from '../components/techniqueIcons';
import { TRICK_EXAMPLES } from '../data/tricks';

const TOOLS = [
  {
    to: '/check',
    Icon: MessageSquareText,
    title: 'Check a message',
    text: 'Paste an SMS, WhatsApp message or email you are unsure about.',
    color: 'bg-blue-50 text-blue-700',
  },
  {
    to: '/check?type=call',
    Icon: PhoneCall,
    title: 'Check a phone call',
    text: 'Tell us what a caller said. We spot fake officials, threats and pressure.',
    color: 'bg-emerald-50 text-emerald-700',
  },
  {
    to: '/check?type=link',
    Icon: Globe,
    title: 'Check a website link',
    text: 'Find fake and look-alike website addresses — without opening the link.',
    color: 'bg-sky-50 text-sky-700',
  },
];

export default function HomePage() {
  return (
    <div className="space-y-10">
      <section className="rounded-3xl bg-gradient-to-br from-blue-50 via-white to-emerald-50 px-6 py-10 text-center shadow-sm ring-1 ring-slate-200 sm:px-10 sm:py-14">
        <div className="flex justify-center">
          <Logo size="lg" />
        </div>
        <p className="mt-4 text-lg font-semibold tracking-wide text-emerald-700">Pause. Listen. Stay Safe.</p>
        <h1 className="mx-auto mt-4 max-w-2xl text-3xl font-bold leading-tight text-slate-900 sm:text-4xl">
          Got a message that doesn&rsquo;t feel right? Let&rsquo;s check it together.
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-lg text-slate-600">
          Paste a text, WhatsApp message or email, tell us what a caller said, or check a website link. Beware shows you
          the tricks being used, in plain, simple words &mdash; and reads the warning out loud to you.
        </p>

        <div className="mt-8 flex flex-col items-center gap-5">
          <Link
            to="/check"
            className="inline-flex items-center gap-3 rounded-2xl bg-blue-600 px-8 py-4 text-xl font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
          >
            Check a Message <ArrowRight className="h-6 w-6" aria-hidden />
          </Link>
          <div className="w-full max-w-md">
            <p className="mb-2 text-sm font-medium text-slate-500">How would you like things explained?</p>
            <ModeToggle large />
          </div>
        </div>
      </section>

      <section aria-labelledby="tools" className="space-y-4">
        <h2 id="tools" className="text-2xl font-bold text-slate-900">What would you like to check?</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {TOOLS.map(({ to, Icon, title, text, color }) => (
            <Link
              key={title}
              to={to}
              className="group rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-md hover:ring-blue-300"
            >
              <span className={`grid h-12 w-12 place-items-center rounded-2xl ${color}`}>
                <Icon className="h-6 w-6" aria-hidden />
              </span>
              <h3 className="mt-4 flex items-center gap-2 text-xl font-bold text-slate-900">
                {title} <ArrowRight className="h-5 w-5 text-blue-600 transition group-hover:translate-x-1" aria-hidden />
              </h3>
              <p className="mt-2 text-slate-600">{text}</p>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="tricks" className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-200">
        <div className="bg-gradient-to-r from-indigo-50 via-blue-50 to-white p-6 sm:p-8">
          <p className="inline-flex items-center gap-2 rounded-full bg-indigo-100 px-3 py-1 text-sm font-bold text-indigo-800">
            <Brain className="h-4 w-4" aria-hidden /> What makes Beware different
          </p>
          <h2 id="tricks" className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">
            We don&rsquo;t just say &ldquo;scam&rdquo;. We show you the mind tricks.
          </h2>
          <p className="mt-2 max-w-2xl text-lg text-slate-600">
            Scammers don&rsquo;t hack your phone &mdash; they hack your feelings. Beware&rsquo;s Psychological Manipulation Detector finds
            the exact words used to scare, rush or pressure you, and teaches you how to resist each trick.
          </p>
        </div>
        <ul className="grid gap-3 p-6 sm:grid-cols-2 sm:p-8 lg:grid-cols-3">
          {TRICK_EXAMPLES.map(({ technique, quote, meaning }) => {
            const Icon = TECHNIQUE_ICON[technique];
            const color = TECHNIQUE_COLOR[technique];
            return (
              <li key={technique} className={`rounded-2xl bg-white p-4 ring-2 ${color.ring}`}>
                <p className="flex items-center gap-2 font-bold text-slate-900">
                  <span className={`grid h-8 w-8 place-items-center rounded-lg ${color.chip}`}>
                    <Icon className="h-4 w-4" aria-hidden />
                  </span>
                  {technique}
                </p>
                <p className={`mt-3 rounded-xl px-3 py-2 italic text-slate-900 ${color.mark}`}>&ldquo;{quote}&rdquo;</p>
                <p className="mt-2 text-slate-600">{meaning}</p>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="flex flex-col items-center justify-between gap-4 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:flex-row">
        <div className="flex items-center gap-4">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-amber-50 text-amber-700">
            <Gamepad2 className="h-6 w-6" aria-hidden />
          </span>
          <div>
            <h2 className="text-xl font-bold text-slate-900">Practise spotting scams</h2>
            <p className="text-slate-600">Try safe, made-up examples and learn the tricks before they happen to you.</p>
          </div>
        </div>
        <Link
          to="/practice"
          className="shrink-0 rounded-2xl border-2 border-blue-600 px-5 py-3 font-bold text-blue-700 hover:bg-blue-50"
        >
          Start practising
        </Link>
      </section>
    </div>
  );
}
