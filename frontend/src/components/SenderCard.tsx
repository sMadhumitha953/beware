import { AlertTriangle, Drama, Gauge, HandCoins, Link2, UserRound } from 'lucide-react';
import type { SenderAnalysis, Source, UrlCheck } from '../lib/types';
import { RISK_STYLE } from '../lib/risk';
import { DomainHighlight, UrlFlagList } from './LinkCheck';

function List({ title, items, Icon, tone }: { title: string; items: string[]; Icon: typeof Drama; tone: string }) {
  if (!items.length) return null;
  return (
    <div className="rounded-2xl bg-slate-50 p-4">
      <h4 className="flex items-center gap-2 font-bold text-slate-900">
        <Icon className={`h-5 w-5 ${tone}`} aria-hidden /> {title}
      </h4>
      <ul className="mt-2 list-disc space-y-1 pl-6 text-slate-700">
        {items.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
    </div>
  );
}

/** "Who is this and what do they want?" — the impersonation / threat / pressure breakdown. */
export function SenderCard({ sender, source }: { sender: SenderAnalysis; source: Source }) {
  const empty =
    !sender.claimed_identity &&
    !sender.what_they_want &&
    !sender.impersonation_signs.length &&
    !sender.threats.length &&
    !sender.pressure_tactics.length;
  if (empty) return null;
  const who = source === 'call' ? 'caller' : 'sender';

  return (
    <section aria-labelledby="sender-heading" className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
      <h2 id="sender-heading" className="flex items-center gap-2 text-xl font-bold text-slate-900">
        <UserRound className="h-6 w-6 text-blue-600" aria-hidden />
        {source === 'call' ? 'Who called, and what did they want?' : 'Who sent this, and what do they want?'}
      </h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl bg-blue-50 p-4">
          <p className="text-sm font-semibold text-blue-800">The {who} claimed to be</p>
          <p className="mt-1 text-lg font-bold text-slate-900">{sender.claimed_identity || 'Not stated'}</p>
        </div>
        <div className="rounded-2xl bg-orange-50 p-4">
          <p className="flex items-center gap-1 text-sm font-semibold text-orange-800">
            <HandCoins className="h-4 w-4" aria-hidden /> What they want from you
          </p>
          <p className="mt-1 text-lg font-bold text-slate-900">{sender.what_they_want || 'Nothing specific'}</p>
        </div>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <List title="Signs of pretending" items={sender.impersonation_signs} Icon={Drama} tone="text-indigo-600" />
        <List title="Threats" items={sender.threats} Icon={AlertTriangle} tone="text-rose-600" />
        <List title="Pressure tactics" items={sender.pressure_tactics} Icon={Gauge} tone="text-amber-600" />
      </div>
    </section>
  );
}

export function LinksInMessage({ links }: { links: UrlCheck[] }) {
  if (!links.length) return null;
  return (
    <section aria-labelledby="links-heading" className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
      <h2 id="links-heading" className="flex items-center gap-2 text-xl font-bold text-slate-900">
        <Link2 className="h-6 w-6 text-blue-600" aria-hidden /> Links found in this message
      </h2>
      <p className="mt-1 text-slate-600">We checked the address only. We did not open these links, and you shouldn&rsquo;t either.</p>
      <ul className="mt-4 space-y-4">
        {links.map((l) => {
          const st = RISK_STYLE[l.risk_level];
          return (
            <li key={l.url} className="rounded-2xl p-4 ring-1 ring-slate-200">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${st.badge}`}>{st.label}</span>
                <span className="text-lg">
                  <DomainHighlight url={l.url} domain={l.registered_domain} />
                </span>
              </div>
              {l.registered_domain && (
                <p className="mt-2 text-slate-700">
                  Real website: <strong>{l.registered_domain}</strong>
                </p>
              )}
              <div className="mt-3">
                <UrlFlagList flags={l.flags.slice(0, 4)} />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
