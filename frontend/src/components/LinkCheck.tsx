import { AlertCircle, CheckCircle2, Globe, HeartHandshake, Info, Link2, Loader2, ShieldAlert } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { LINK_EXAMPLES } from '../data/examples';
import { useSpeech } from '../hooks/useSpeech';
import { analyzeUrl, ApiError } from '../lib/api';
import { useApp } from '../lib/AppContext';
import { isHighRisk, RISK_STYLE, SOS_VOICE_SUFFIX } from '../lib/risk';
import { buildLinkReport, shareText } from '../lib/report';
import { SosPanel } from './SosPanel';
import type { UrlAnalysis, UrlFlag } from '../lib/types';
import { VoiceAssistant } from './VoiceAssistant';

const SEVERITY: Record<UrlFlag['severity'], { label: string; cls: string }> = {
  high: { label: 'Serious', cls: 'bg-red-600 text-white' },
  medium: { label: 'Warning', cls: 'bg-orange-500 text-white' },
  low: { label: 'Minor', cls: 'bg-slate-200 text-slate-700' },
};

/** Shows the address with the part that really decides the website (the registered domain) highlighted. */
export function DomainHighlight({ url, domain }: { url: string; domain: string }) {
  const display = url.replace(/^https?:\/\//i, '');
  const idx = domain ? display.toLowerCase().lastIndexOf(domain.toLowerCase(), display.indexOf('/') === -1 ? undefined : display.indexOf('/')) : -1;
  if (idx < 0) return <span className="break-all font-mono">{display}</span>;
  return (
    <span className="break-all font-mono">
      <span className="text-slate-400">{display.slice(0, idx)}</span>
      <mark className="rounded bg-yellow-200 px-0.5 font-bold text-slate-900">{display.slice(idx, idx + domain.length)}</mark>
      <span className="text-slate-400">{display.slice(idx + domain.length)}</span>
    </span>
  );
}

export function UrlFlagList({ flags }: { flags: UrlFlag[] }) {
  if (flags.length === 0) {
    return (
      <p className="flex gap-2 rounded-2xl bg-emerald-50 p-4 text-emerald-900">
        <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden /> We did not find obvious warning signs in this address.
      </p>
    );
  }
  return (
    <ul className="space-y-2">
      {flags.map((f) => (
        <li key={f.id} className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${SEVERITY[f.severity].cls}`}>{SEVERITY[f.severity].label}</span>
            <h4 className="font-bold text-slate-900">{f.title}</h4>
          </div>
          <p className="mt-1 text-slate-700">{f.detail}</p>
        </li>
      ))}
    </ul>
  );
}

export function LinkCheck() {
  const { mode } = useApp();
  const speech = useSpeech();
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<UrlAnalysis | null>(null);
  const [resultId, setResultId] = useState(0);
  const spokenFor = useRef(0);
  const resultRef = useRef<HTMLDivElement>(null);
  const rate = mode === 'simple' ? 0.88 : 0.95;
  const high = !!result && isHighRisk(result.risk_level);
  const script = result ? result.voice_warning_script + (high ? SOS_VOICE_SUFFIX : '') : '';

  useEffect(() => {
    if (!result || spokenFor.current === resultId) return;
    spokenFor.current = resultId;
    resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    void speech.speak(script, { rate });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result, resultId]);

  async function handleCheck() {
    if (!url.trim()) {
      setError('Please paste the link you want to check.');
      return;
    }
    speech.prime();
    setError(null);
    setLoading(true);
    setResult(null);
    try {
      const r = await analyzeUrl(url.trim(), mode);
      setResult(r);
      setResultId((id) => id + 1);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  const style = result ? RISK_STYLE[result.risk_level] : null;

  return (
    <div className="space-y-6">
      <div className="flex gap-3 rounded-2xl bg-amber-50 p-4 text-amber-900 ring-1 ring-amber-200">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
        <p>
          <strong>Don&rsquo;t open the link.</strong> Press and hold it, choose &ldquo;Copy link&rdquo;, and paste it here. Beware only reads
          the address &mdash; it never visits the website.
        </p>
      </div>

      <div className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:p-6">
        <label htmlFor="url" className="text-lg font-bold text-slate-900">
          The suspicious link
        </label>
        <div className="mt-3 flex items-center gap-2 rounded-2xl border-2 border-slate-200 bg-slate-50 px-4 focus-within:border-blue-500 focus-within:bg-white">
          <Link2 className="h-5 w-5 shrink-0 text-slate-400" aria-hidden />
          <input
            id="url"
            type="text"
            inputMode="url"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            value={url}
            disabled={loading}
            onChange={(e) => {
              setUrl(e.target.value);
              if (error) setError(null);
            }}
            onKeyDown={(e) => e.key === 'Enter' && handleCheck()}
            placeholder="Paste the link here, e.g. sbi-kyc-update.co/verify"
            className="w-full bg-transparent py-4 text-lg text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
        </div>

        {error && (
          <div role="alert" className="mt-4 flex gap-3 rounded-2xl bg-orange-50 p-4 text-orange-900 ring-1 ring-orange-200">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
            <p>{error}</p>
          </div>
        )}

        <button
          type="button"
          onClick={handleCheck}
          disabled={loading}
          className="mt-5 flex w-full items-center justify-center gap-3 rounded-2xl bg-blue-600 px-6 py-4 text-xl font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-wait disabled:bg-blue-500"
        >
          {loading ? (
            <>
              <Loader2 className="h-6 w-6 animate-spin" aria-hidden /> Checking the link&hellip;
            </>
          ) : (
            <>
              <Globe className="h-6 w-6" aria-hidden /> Check Link
            </>
          )}
        </button>

        <div className="mt-5">
          <p className="font-semibold text-slate-700">Try a made-up example:</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {LINK_EXAMPLES.map((ex) => (
              <button
                key={ex.label}
                type="button"
                disabled={loading}
                onClick={() => {
                  setUrl(ex.url);
                  setError(null);
                }}
                className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-800"
              >
                {ex.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {result && style && (
        <div ref={resultRef} className="scroll-mt-24 space-y-5" aria-live="polite">
          <section className={`rounded-3xl p-5 ring-1 sm:p-7 ${style.card}`}>
            <div className="flex items-start gap-4">
              <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl ${style.icon}`}>
                <style.Icon className="h-8 w-8" aria-hidden />
              </span>
              <div className="min-w-0">
                <span className={`inline-block rounded-full px-3 py-1 text-sm font-bold ${style.badge}`}>{style.label}</span>
                <h2 className="mt-2 text-2xl font-bold leading-snug text-slate-900">{result.short_warning}</h2>
              </div>
            </div>
            <div className="mt-5 rounded-2xl bg-white/80 p-4">
              <p className="text-sm font-semibold text-slate-600">The real website name is the highlighted part:</p>
              <p className="mt-1 text-lg">
                <DomainHighlight url={result.url} domain={result.registered_domain} />
              </p>
              {result.registered_domain && (
                <p className="mt-2 text-slate-700">
                  This link really goes to <strong>{result.registered_domain}</strong>, no matter what other words it contains.
                </p>
              )}
            </div>
            <p className="mt-4 text-lg leading-relaxed text-slate-800">{result.simple_explanation}</p>
            {mode === 'detailed' && (
              <p className="mt-2 text-sm font-semibold text-slate-600">Rule-based link score: {result.risk_score} / 100</p>
            )}
          </section>

          <VoiceAssistant
            status={speech.status}
            script={script}
            onPlay={() => void speech.speak(script, { rate })}
            onPause={speech.pause}
            onResume={speech.resume}
            onStop={speech.stop}
          />

          {high && <SosPanel report={buildLinkReport(result)} share={shareText(result.short_warning, result.risk_level)} />}

          <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
            <h3 className="text-xl font-bold text-slate-900">Warning signs in the address</h3>
            <div className="mt-4">
              <UrlFlagList flags={result.flags} />
            </div>
          </section>

          <section className="rounded-3xl bg-emerald-50 p-5 ring-1 ring-emerald-200 sm:p-6">
            <h3 className="flex items-center gap-2 text-xl font-bold text-slate-900">
              <HeartHandshake className="h-6 w-6 text-emerald-700" aria-hidden /> What you can do now
            </h3>
            <ol className="mt-4 space-y-3">
              {result.safety_recommendations.map((rec, i) => (
                <li key={rec} className="flex gap-3 rounded-2xl bg-white p-4 shadow-sm">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-emerald-600 font-bold text-white">{i + 1}</span>
                  <span className="text-lg text-slate-800">{rec}</span>
                </li>
              ))}
            </ol>
            <p className="mt-5 flex items-center gap-2 text-lg font-semibold text-emerald-800">
              <CheckCircle2 className="h-6 w-6" aria-hidden /> It&rsquo;s always okay to pause and verify.
            </p>
          </section>

          <p className="flex gap-2 text-sm text-slate-600">
            <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            {result.disclaimer}
            {!result.ai_explained && ' (The AI explanation was unavailable, so this summary was written from the checks above.)'}
          </p>
        </div>
      )}
    </div>
  );
}
