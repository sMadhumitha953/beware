import { Globe, MessageSquareText, PhoneCall } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { LinkCheck } from '../components/LinkCheck';
import { TextCheck } from '../components/TextCheck';

const TABS = [
  { id: 'message', label: 'Message', hint: 'SMS, WhatsApp, email', Icon: MessageSquareText },
  { id: 'call', label: 'Phone call', hint: 'What a caller said', Icon: PhoneCall },
  { id: 'link', label: 'Website link', hint: 'A suspicious link', Icon: Globe },
] as const;

type TabId = (typeof TABS)[number]['id'];

const TITLES: Record<TabId, { title: string; sub: string }> = {
  message: { title: 'Check a message', sub: 'Not sure if a message is real? We’ll look for the tricks scammers use.' },
  call: { title: 'Check a phone call', sub: 'Tell us what the caller said. We’ll spot impersonation, threats and pressure.' },
  link: { title: 'Check a website link', sub: 'Paste a link and we’ll check the address for warning signs — without opening it.' },
};

export default function CheckPage() {
  const [params, setParams] = useSearchParams();
  const raw = params.get('type');
  const tab: TabId = raw === 'call' || raw === 'link' ? raw : 'message';

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">{TITLES[tab].title}</h1>
        <p className="mt-2 text-lg text-slate-600">{TITLES[tab].sub}</p>
      </div>

      <div role="tablist" aria-label="What do you want to check?" className="grid grid-cols-3 gap-2 rounded-3xl bg-slate-100 p-1.5">
        {TABS.map(({ id, label, hint, Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => setParams(id === 'message' ? {} : { type: id }, { replace: true })}
              className={`flex flex-col items-center gap-1 rounded-2xl px-2 py-3 text-center transition sm:flex-row sm:justify-center sm:gap-2 ${
                active ? 'bg-white text-blue-700 shadow' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="h-6 w-6 shrink-0" aria-hidden />
              <span className="flex flex-col leading-tight sm:items-start">
                <span className="font-bold">{label}</span>
                <span className="hidden text-xs font-normal text-slate-500 sm:block">{hint}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div role="tabpanel">
        {tab === 'link' ? <LinkCheck /> : <TextCheck key={tab} source={tab} />}
      </div>
    </div>
  );
}
