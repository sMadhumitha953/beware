import { AlertCircle, Loader2, Lock, PhoneCall, Search, Sparkles, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CALL_EXAMPLES, EXAMPLES } from '../data/examples';
import { useSpeech } from '../hooks/useSpeech';
import { analyzeMessage, ApiError, MAX_CHARS } from '../lib/api';
import { useApp } from '../lib/AppContext';
import type { Source } from '../lib/types';

const COPY: Record<Source, { steps: string[]; label: string; placeholder: string; button: string; empty: string; examples: { label: string; text: string }[] }> = {
  message: {
    steps: [
      'Copy the SMS, WhatsApp message or email you received.',
      'Paste it into the box below.',
      'Press “Check for Scam”. We will explain it and read it out loud.',
    ],
    label: 'Your message',
    placeholder: 'Paste a message or tell us what someone said to you...',
    button: 'Check for Scam',
    empty: 'Please paste a message or describe what someone said to you first.',
    examples: EXAMPLES,
  },
  call: {
    steps: [
      'Think about the phone call. Who did they say they were?',
      'Type what the caller said, in your own words. Exact words help most.',
      'Press “Check this Call”. We will look for tricks and read the result aloud.',
    ],
    label: 'What did the caller say?',
    placeholder: 'For example: The caller said he was from my bank. He said my account will be blocked and asked me for the OTP...',
    button: 'Check this Call',
    empty: 'Please type what the caller said first.',
    examples: CALL_EXAMPLES,
  },
};

export function TextCheck({ source }: { source: Source }) {
  const app = useApp();
  const { mode, setResult } = app;
  const draft = source === 'call' ? app.callDraft : app.draft;
  const setDraft = source === 'call' ? app.setCallDraft : app.setDraft;
  const copy = COPY[source];
  const navigate = useNavigate();
  const { prime } = useSpeech();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  const trimmed = draft.trim();
  const tooLong = draft.length > MAX_CHARS;

  async function handleCheck() {
    if (!trimmed) {
      setError(copy.empty);
      return;
    }
    if (tooLong) {
      setError(`That message is too long. Please paste no more than ${MAX_CHARS} characters.`);
      return;
    }
    // Unlock speech while we still have the user's tap, so the warning can play automatically later.
    prime();
    setError(null);
    setLoading(true);
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const result = await analyzeMessage(trimmed, mode, source, controller.signal);
      setResult(result, trimmed);
      navigate('/results');
    } catch (err) {
      if ((err as Error).name === 'AbortError') return;
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.');
    } finally {
      if (abortRef.current === controller) setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {source === 'call' && (
        <div className="flex gap-3 rounded-2xl bg-blue-50 p-4 text-blue-900 ring-1 ring-blue-200">
          <PhoneCall className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
          <p>
            Beware cannot listen to your calls. After a call that worried you, type what the caller said and we will check it
            for impersonation, threats and pressure tricks.
          </p>
        </div>
      )}

      <ol className="grid gap-3 sm:grid-cols-3">
        {copy.steps.map((step, i) => (
          <li key={step} className="flex gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-blue-600 font-bold text-white">
              {i + 1}
            </span>
            <span className="text-slate-700">{step}</span>
          </li>
        ))}
      </ol>

      <div className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:p-6">
        <label htmlFor="message" className="text-lg font-bold text-slate-900">
          {copy.label}
        </label>
        <div className="relative mt-3">
          <textarea
            id="message"
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              if (error) setError(null);
            }}
            disabled={loading}
            rows={8}
            placeholder={copy.placeholder}
            aria-describedby="message-help"
            aria-invalid={tooLong || undefined}
            className="w-full resize-y rounded-2xl border-2 border-slate-200 bg-slate-50 p-4 text-lg leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none disabled:opacity-60"
          />
          {draft && !loading && (
            <button
              type="button"
              onClick={() => setDraft('')}
              className="absolute right-3 top-3 rounded-full bg-white p-1.5 text-slate-500 shadow ring-1 ring-slate-200 hover:text-slate-800"
              aria-label="Clear message"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div id="message-help" className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <Lock className="h-4 w-4" aria-hidden /> We don&rsquo;t save your message. Never paste your passwords or PINs.
          </span>
          <span className={tooLong ? 'font-semibold text-red-600' : ''}>
            {draft.length.toLocaleString()} / {MAX_CHARS.toLocaleString()}
          </span>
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
              <Loader2 className="h-6 w-6 animate-spin" aria-hidden /> Checking carefully&hellip;
            </>
          ) : (
            <>
              <Search className="h-6 w-6" aria-hidden /> {copy.button}
            </>
          )}
        </button>
        {loading && (
          <p className="mt-3 text-center text-slate-600" aria-live="polite">
            This can take up to a minute. Take a breath &mdash; there&rsquo;s no rush.
          </p>
        )}
      </div>

      <div className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:p-6">
        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <Sparkles className="h-5 w-5 text-blue-600" aria-hidden /> Want to try it first?
        </h2>
        <p className="mt-1 text-slate-600">Tap a made-up example to put it in the box, then press {copy.button}.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {copy.examples.map((ex) => (
            <button
              key={ex.label}
              type="button"
              disabled={loading}
              onClick={() => {
                setDraft(ex.text);
                setError(null);
                document.getElementById('message')?.focus();
              }}
              className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-800"
            >
              {ex.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
