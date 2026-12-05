import { CheckCircle2, Gamepad2, HeartHandshake, Info, MessageSquareText, PhoneCall, Volume2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ManipulationDetector } from '../components/ManipulationDetector';
import { LinksInMessage, SenderCard } from '../components/SenderCard';
import { VoiceAssistant } from '../components/VoiceAssistant';
import { useSpeech } from '../hooks/useSpeech';
import { useApp } from '../lib/AppContext';
import { isHighRisk, RISK_STYLE, SOS_VOICE_SUFFIX } from '../lib/risk';
import { SosPanel } from '../components/SosPanel';
import { buildMessageReport, shareText } from '../lib/report';

export default function ResultsPage() {
  const { result, resultId, mode, setDraft, setCallDraft, analyzedText } = useApp();
  const speech = useSpeech();
  const [tab, setTab] = useState<'simple' | 'detailed'>('simple');
  const spokenFor = useRef<number | null>(null);
  const rate = mode === 'simple' ? 0.88 : 0.95;
  const high = !!result && isHighRisk(result.risk_level);
  const script = result ? result.voice_warning_script + (high ? SOS_VOICE_SUFFIX : '') : '';

  // Automatically speak once per new analysis result (guarded against re-renders).
  useEffect(() => {
    if (!result || spokenFor.current === resultId) return;
    spokenFor.current = resultId;
    void speech.speak(script, { rate });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result, resultId]);

  if (!result) return <Navigate to="/check" replace />;

  const style = RISK_STYLE[result.risk_level];
  const detailed = mode === 'detailed';

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      {/* 1. Clear risk warning */}
      <section aria-labelledby="risk-heading" className={`rounded-3xl p-5 ring-1 sm:p-7 ${style.card}`}>
        <div className="flex items-start gap-4">
          <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl ${style.icon}`}>
            <style.Icon className="h-8 w-8" aria-hidden />
          </span>
          <div className="min-w-0">
            <span className={`inline-block rounded-full px-3 py-1 text-sm font-bold ${style.badge}`}>{style.label}</span>
            <h1 id="risk-heading" className="mt-2 text-2xl font-bold leading-snug text-slate-900 sm:text-3xl">
              {result.short_warning}
            </h1>
            <p className="mt-1 font-medium text-slate-700">{style.plain}.</p>
          </div>
        </div>

        {detailed && (
          <div className="mt-5 rounded-2xl bg-white/70 p-4">
            <div className="flex items-center justify-between text-sm font-semibold text-slate-700">
              <span>Risk score</span>
              <span>{result.risk_score} / 100</span>
            </div>
            <div
              className="mt-2 h-3 overflow-hidden rounded-full bg-slate-200"
              role="meter"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={result.risk_score}
              aria-label="Risk score"
            >
              <div className={`h-full rounded-full ${style.bar}`} style={{ width: `${result.risk_score}%` }} />
            </div>
            <p className="mt-3 text-slate-700">
              <span className="font-semibold">Why this level: </span>
              {result.risk_reason}
            </p>
          </div>
        )}
        <p className="mt-4 flex gap-2 text-sm text-slate-600">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          {result.disclaimer}
        </p>
      </section>

      {/* 2. Voice assistant (auto-plays) */}
      <VoiceAssistant
        status={speech.status}
        script={script}
        onPlay={() => void speech.speak(script, { rate })}
        onPause={speech.pause}
        onResume={speech.resume}
        onStop={speech.stop}
      />

      {/* SOS: shown straight away for high-risk results */}
      {high && (
        <SosPanel report={buildMessageReport(result, analyzedText)} share={shareText(result.short_warning, result.risk_level)} />
      )}

      {/* 3. CORE: psychological manipulation detector */}
      <ManipulationDetector
        tactics={result.detected_manipulation_tactics}
        summary={result.manipulation_summary}
        text={analyzedText}
        mode={mode}
        source={result.source}
      />

      {/* 4. Who is behind it and what they want (impersonation, threats, pressure) */}
      <SenderCard sender={result.sender_analysis} source={result.source} />

      {/* 5. Explanation */}
      <section aria-labelledby="explain-heading" className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
        <h2 id="explain-heading" className="text-xl font-bold text-slate-900">
          What&rsquo;s going on?
        </h2>
        <div role="tablist" aria-label="Explanation detail" className="mt-3 inline-flex rounded-2xl bg-slate-100 p-1">
          {(['simple', 'detailed'] as const).map((t) => (
            <button
              key={t}
              role="tab"
              type="button"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={`rounded-xl px-4 py-2 font-semibold ${tab === t ? 'bg-white text-blue-700 shadow' : 'text-slate-600'}`}
            >
              {t === 'simple' ? 'Very simple' : 'More detail'}
            </button>
          ))}
        </div>
        <p role="tabpanel" className="mt-4 whitespace-pre-line text-lg leading-relaxed text-slate-800">
          {tab === 'simple' ? result.simple_explanation : result.detailed_explanation}
        </p>
        <button
          type="button"
          onClick={() =>
            void speech.speak(tab === 'simple' ? result.simple_explanation : result.detailed_explanation, { rate })
          }
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-50 px-4 py-2 font-semibold text-blue-800 hover:bg-blue-100"
        >
          <Volume2 className="h-5 w-5" aria-hidden /> Read this aloud
        </button>
      </section>

      {/* Links inside the message (rule-based, never opened) */}
      <LinksInMessage links={result.link_checks} />

      {/* 5. Safety advisor */}
      <section aria-labelledby="steps-heading" className="rounded-3xl bg-emerald-50 p-5 ring-1 ring-emerald-200 sm:p-6">
        <h2 id="steps-heading" className="flex items-center gap-2 text-xl font-bold text-slate-900">
          <HeartHandshake className="h-6 w-6 text-emerald-700" aria-hidden /> What you can do now
        </h2>
        <ol className="mt-4 space-y-3">
          {result.safety_recommendations.map((rec, i) => (
            <li key={rec} className="flex gap-3 rounded-2xl bg-white p-4 shadow-sm">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-emerald-600 font-bold text-white">
                {i + 1}
              </span>
              <span className="text-lg text-slate-800">{rec}</span>
            </li>
          ))}
        </ol>
        <p className="mt-5 flex items-center gap-2 text-lg font-semibold text-emerald-800">
          <CheckCircle2 className="h-6 w-6" aria-hidden /> It&rsquo;s always okay to pause and verify.
        </p>
      </section>

      {result.risk_level === 'Medium' && (
        <SosPanel report={buildMessageReport(result, analyzedText)} share={shareText(result.short_warning, result.risk_level)} />
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <Link
          to={result.source === 'call' ? '/check?type=call' : '/check'}
          onClick={() => {
            speech.stop();
            if (result.source === 'call') setCallDraft('');
            else setDraft('');
          }}
          className="flex items-center justify-center gap-2 rounded-2xl bg-blue-600 px-5 py-4 text-lg font-bold text-white hover:bg-blue-700"
        >
          {result.source === 'call' ? <PhoneCall className="h-5 w-5" aria-hidden /> : <MessageSquareText className="h-5 w-5" aria-hidden />}
          {result.source === 'call' ? 'Check another call' : 'Check another message'}
        </Link>
        <Link
          to="/practice"
          className="flex items-center justify-center gap-2 rounded-2xl border-2 border-blue-600 px-5 py-4 text-lg font-bold text-blue-700 hover:bg-blue-50"
        >
          <Gamepad2 className="h-5 w-5" aria-hidden /> Practise spotting scams
        </Link>
      </div>
    </div>
  );
}
