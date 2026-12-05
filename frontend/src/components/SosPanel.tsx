import {
  Check,
  ChevronDown,
  ClipboardCopy,
  ExternalLink,
  LifeBuoy,
  MessageCircle,
  Pencil,
  Phone,
  Share2,
  ShieldAlert,
  UserPlus,
} from 'lucide-react';
import { useState } from 'react';
import { defaultRegion, HELPLINES, REGIONS, type HelpItem, type Region } from '../data/helplines';
import { cleanPhone, loadContact, saveContact, smsHref, type TrustedContact } from '../lib/trustedContact';

interface Props {
  /** Ready-to-paste report text, if there is an analysis to report. */
  report?: string;
  /** Short text to share with a trusted person. */
  share?: string;
  /** Start with the details (reporting options) expanded. */
  expanded?: boolean;
}

const bigBtn =
  'flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-4 text-lg font-bold transition focus-visible:outline-offset-4';

function HelpLink({ item }: { item: HelpItem }) {
  const href = item.tel ? `tel:${item.tel}` : item.sms ? `sms:${item.sms}` : item.url;
  const Icon = item.tel ? Phone : item.sms ? MessageCircle : item.url ? ExternalLink : LifeBuoy;
  const body = (
    <>
      <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${item.urgent ? 'text-white' : 'text-blue-700'}`} aria-hidden />
      <span>
        <span className="block font-bold">{item.label}</span>
        <span className={`block text-sm ${item.urgent ? 'text-red-50' : 'text-slate-600'}`}>{item.detail}</span>
      </span>
    </>
  );
  const cls = `flex gap-3 rounded-2xl p-4 text-left ${
    item.urgent ? 'bg-red-600 text-white hover:bg-red-700' : 'bg-white text-slate-900 ring-1 ring-slate-200 hover:ring-blue-300'
  }`;
  if (!href) return <div className={cls}>{body}</div>;
  return (
    <a href={href} className={cls} {...(item.url ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {body}
    </a>
  );
}

function ContactEditor({ initial, onSave, onCancel }: { initial: TrustedContact | null; onSave: (c: TrustedContact) => void; onCancel?: () => void }) {
  const [name, setName] = useState(initial?.name ?? '');
  const [phone, setPhone] = useState(initial?.phone ?? '');
  const valid = name.trim().length > 0 && cleanPhone(phone).replace('+', '').length >= 3;
  return (
    <form
      className="space-y-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200"
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) onSave({ name: name.trim(), phone: phone.trim() });
      }}
    >
      <p className="font-bold text-slate-900">Add someone you trust</p>
      <p className="text-sm text-slate-600">A family member or friend you can call when unsure. Saved only on this device.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-semibold text-slate-700">Name</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Priya (daughter)"
            className="mt-1 w-full rounded-xl border-2 border-slate-200 px-3 py-2.5 text-lg focus:border-blue-500 focus:outline-none"
          />
        </label>
        <label className="block">
          <span className="text-sm font-semibold text-slate-700">Phone number</span>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            type="tel"
            inputMode="tel"
            placeholder="e.g. +91 98765 43210"
            className="mt-1 w-full rounded-xl border-2 border-slate-200 px-3 py-2.5 text-lg focus:border-blue-500 focus:outline-none"
          />
        </label>
      </div>
      <div className="flex gap-2">
        <button type="submit" disabled={!valid} className="rounded-xl bg-blue-600 px-5 py-2.5 font-bold text-white disabled:opacity-40">
          Save
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="rounded-xl bg-slate-100 px-5 py-2.5 font-bold text-slate-700">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export function SosPanel({ report, share, expanded = false }: Props) {
  const [contact, setContact] = useState<TrustedContact | null>(() => loadContact());
  const [editing, setEditing] = useState(false);
  const [region, setRegionState] = useState<Region>(() => defaultRegion());
  const [open, setOpen] = useState(expanded);
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);
  const help = HELPLINES[region];

  const setRegion = (r: Region) => {
    setRegionState(r);
    localStorage.setItem('beware-region', r);
  };

  async function copyReport() {
    if (!report) return;
    try {
      await navigator.clipboard.writeText(report);
    } catch {
      // Fallback for browsers without clipboard permission.
      const ta = document.createElement('textarea');
      ta.value = report;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  }

  async function shareWarning() {
    if (!share) return;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Beware warning', text: share });
        setShared(true);
      } catch {
        /* user cancelled */
      }
    } else {
      await navigator.clipboard?.writeText(share).catch(() => undefined);
      setShared(true);
      setTimeout(() => setShared(false), 3000);
    }
  }

  return (
    <section id="sos" aria-labelledby="sos-heading" className="scroll-mt-24 overflow-hidden rounded-3xl bg-red-50 ring-2 ring-red-200">
      <div className="p-5 sm:p-6">
        <h2 id="sos-heading" className="flex items-center gap-2 text-2xl font-bold text-red-800">
          <LifeBuoy className="h-7 w-7" aria-hidden /> SOS – Get help now
        </h2>
        <p className="mt-1 text-lg text-slate-800">You&rsquo;re not alone, and you haven&rsquo;t done anything wrong. Here&rsquo;s who can help.</p>

        <div className="mt-4 space-y-3">
          {/* 1. Urgent: lost money / shared details */}
          <HelpLink item={help.lostMoney} />

          {/* 2. Trusted person */}
          {contact && !editing ? (
            <div className="grid gap-2 sm:grid-cols-2">
              <a href={`tel:${cleanPhone(contact.phone)}`} className={`${bigBtn} bg-blue-600 text-white hover:bg-blue-700`}>
                <Phone className="h-6 w-6" aria-hidden /> Call {contact.name}
              </a>
              <a
                href={smsHref(contact.phone, share ?? 'I received a suspicious message. Can you help me check it?')}
                className={`${bigBtn} bg-white text-blue-800 ring-2 ring-blue-200 hover:bg-blue-50`}
              >
                <MessageCircle className="h-6 w-6" aria-hidden /> Text {contact.name}
              </a>
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="flex items-center gap-1 text-sm font-semibold text-slate-600 hover:text-slate-900 sm:col-span-2"
              >
                <Pencil className="h-4 w-4" aria-hidden /> Change trusted person
              </button>
            </div>
          ) : editing || !contact ? (
            editing ? (
              <ContactEditor
                initial={contact}
                onCancel={() => setEditing(false)}
                onSave={(c) => {
                  saveContact(c);
                  setContact(c);
                  setEditing(false);
                }}
              />
            ) : (
              <button
                type="button"
                onClick={() => setEditing(true)}
                className={`${bigBtn} bg-white text-blue-800 ring-2 ring-blue-200 hover:bg-blue-50`}
              >
                <UserPlus className="h-6 w-6" aria-hidden /> Add a trusted person to call
              </button>
            )
          ) : null}

          {/* 3. Share & report */}
          <div className="grid gap-2 sm:grid-cols-2">
            {share && (
              <button type="button" onClick={shareWarning} className={`${bigBtn} bg-white text-slate-800 ring-1 ring-slate-200 hover:bg-slate-50`}>
                {shared ? <Check className="h-6 w-6 text-emerald-600" aria-hidden /> : <Share2 className="h-6 w-6" aria-hidden />}
                {shared ? 'Ready to share' : 'Share this warning'}
              </button>
            )}
            {report && (
              <button type="button" onClick={copyReport} className={`${bigBtn} bg-white text-slate-800 ring-1 ring-slate-200 hover:bg-slate-50`}>
                {copied ? <Check className="h-6 w-6 text-emerald-600" aria-hidden /> : <ClipboardCopy className="h-6 w-6" aria-hidden />}
                {copied ? 'Report copied!' : 'Copy report details'}
              </button>
            )}
          </div>
          {copied && (
            <p role="status" className="text-sm text-slate-700">
              Paste it into the official report form below. Add the sender&rsquo;s number and the date.
            </p>
          )}
        </div>
      </div>

      {/* 4. Where to report */}
      <div className="border-t border-red-200 bg-white/60 p-5 sm:p-6">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="flex w-full items-center justify-between text-left text-lg font-bold text-slate-900"
        >
          <span className="flex items-center gap-2">
            <ShieldAlert className="h-6 w-6 text-red-700" aria-hidden /> Report the scam
          </span>
          <ChevronDown className={`h-6 w-6 transition ${open ? 'rotate-180' : ''}`} aria-hidden />
        </button>
        {open && (
          <div className="mt-4 space-y-3">
            <label className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-slate-700">Where do you live?</span>
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value as Region)}
                className="rounded-xl border-2 border-slate-200 bg-white px-3 py-2 text-base font-semibold focus:border-blue-500 focus:outline-none"
              >
                {REGIONS.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>
            </label>
            <div className="grid gap-2 sm:grid-cols-2">
              {help.items.map((item) => (
                <HelpLink key={item.label} item={item} />
              ))}
            </div>
            <p className="text-sm text-slate-600">
              Beware never contacts anyone for you. Calls, texts and reports only happen when you tap them yourself.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
