import { Brain, ChevronDown, Info, Quote, ShieldCheck, Sparkles } from 'lucide-react';
import { useMemo, useState, type ReactNode } from 'react';
import type { ManipulationTactic, Mode, Source } from '../lib/types';
import { INTENSITY_LABEL, INTENSITY_LEVEL, TECHNIQUE_COLOR, TECHNIQUE_ICON, TECHNIQUE_PLAIN } from './techniqueIcons';

interface Props {
  tactics: ManipulationTactic[];
  summary: string;
  text: string;
  mode: Mode;
  source: Source;
}

const name = (t: string, mode: Mode) => (mode === 'detailed' ? t : TECHNIQUE_PLAIN[t] ?? t);

function IntensityMeter({ technique, intensity }: { technique: string; intensity: string }) {
  const level = INTENSITY_LEVEL[intensity] ?? 0;
  const color = TECHNIQUE_COLOR[technique]?.bar ?? 'bg-slate-500';
  return (
    <span className="inline-flex items-center gap-2" aria-label={`Strength: ${INTENSITY_LABEL[intensity]}`}>
      <span className="flex gap-1" aria-hidden>
        {[1, 2, 3].map((i) => (
          <span key={i} className={`h-2.5 w-6 rounded-full ${i <= level ? color : 'bg-slate-200'}`} />
        ))}
      </span>
      <span className="text-sm font-semibold text-slate-600">{INTENSITY_LABEL[intensity]}</span>
    </span>
  );
}

function escapeRegex(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Builds a forgiving regex for a quote: any whitespace, any quote/apostrophe style. */
function quotePattern(evidence: string): RegExp | null {
  const trimmed = evidence.trim().replace(/^["'“”‘’]+|["'“”‘’.,!?]+$/g, '');
  if (trimmed.length < 2) return null;
  const pattern = escapeRegex(trimmed)
    .replace(/\s+/g, '\\s+')
    .replace(/['’‘]/g, "['’‘]")
    .replace(/["“”]/g, '["“”]');
  return new RegExp(pattern, 'i');
}

/** The user's own text, with each detected trick's words highlighted in that trick's colour. */
function HighlightedText({ text, tactics, mode }: { text: string; tactics: ManipulationTactic[]; mode: Mode }) {
  const parts = useMemo(() => {
    const spans: { start: number; end: number; technique: string }[] = [];
    for (const t of tactics) {
      if (!t.detected || !t.evidence) continue;
      const re = quotePattern(t.evidence);
      const m = re ? re.exec(text) : null;
      if (m && m.index >= 0) spans.push({ start: m.index, end: m.index + m[0].length, technique: t.technique });
    }
    spans.sort((a, b) => a.start - b.start || b.end - a.end);
    const kept: typeof spans = [];
    for (const s of spans) {
      const last = kept[kept.length - 1];
      if (!last || s.start >= last.end) kept.push(s);
    }
    const out: ReactNode[] = [];
    let pos = 0;
    kept.forEach((s, i) => {
      if (s.start > pos) out.push(text.slice(pos, s.start));
      const Icon = TECHNIQUE_ICON[s.technique];
      const color = TECHNIQUE_COLOR[s.technique];
      out.push(
        <mark
          key={i}
          className={`rounded px-0.5 text-slate-900 underline decoration-2 underline-offset-4 ${color?.mark ?? 'bg-yellow-100'}`}
          title={name(s.technique, mode)}
        >
          <span className={`mr-1 inline-flex translate-y-[-1px] items-center gap-0.5 rounded px-1 align-middle text-[0.7em] font-bold no-underline ${color?.chip}`}>
            {Icon && <Icon className="h-3 w-3" aria-hidden />}
            {name(s.technique, mode)}
          </span>
          {text.slice(s.start, s.end)}
        </mark>,
      );
      pos = s.end;
    });
    if (pos < text.length) out.push(text.slice(pos));
    return { nodes: out, count: kept.length };
  }, [text, tactics, mode]);

  if (parts.count === 0) return null;
  return <p className="whitespace-pre-line text-lg leading-loose text-slate-800">{parts.nodes}</p>;
}

export function ManipulationDetector({ tactics, summary, text, mode, source }: Props) {
  const [showText, setShowText] = useState(true);
  const detected = tactics.filter((t) => t.detected);
  const detailed = mode === 'detailed';
  const canHighlight = !!text && detected.some((t) => t.evidence);

  return (
    <section aria-labelledby="manip-heading" className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-200">
      <div className="bg-gradient-to-r from-indigo-50 via-blue-50 to-white p-5 sm:p-6">
        <h2 id="manip-heading" className="flex items-center gap-2 text-xl font-bold text-slate-900 sm:text-2xl">
          <Brain className="h-7 w-7 text-indigo-600" aria-hidden /> Psychological Manipulation Detector
        </h2>
        <p className="mt-1 text-slate-600">
          {detected.length === 0
            ? `We did not find any of the 6 mind tricks scammers commonly use in this ${source === 'call' ? 'call' : 'message'}.`
            : `We found ${detected.length} of the 6 mind tricks scammers use to make people act without thinking.`}
        </p>
        {summary && (
          <div className="mt-4 flex gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-indigo-100">
            <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" aria-hidden />
            <p className="text-lg font-medium leading-relaxed text-slate-800">
              <span className="font-bold text-indigo-800">How they&rsquo;re trying to influence you: </span>
              {summary}
            </p>
          </div>
        )}
      </div>

      <div className="space-y-6 p-5 sm:p-6">
        {/* Six-trick profile */}
        <div>
          <h3 className="font-bold text-slate-900">The 6 tricks we checked</h3>
          <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {tactics.map((t) => {
              const Icon = TECHNIQUE_ICON[t.technique] ?? Info;
              const color = TECHNIQUE_COLOR[t.technique];
              return (
                <li
                  key={t.technique}
                  className={`rounded-2xl p-3 ring-2 ${t.detected ? `bg-white ${color?.ring}` : 'bg-slate-50 ring-transparent opacity-70'}`}
                >
                  <div className="flex items-center gap-2">
                    <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${t.detected ? color?.chip : 'bg-slate-200 text-slate-400'}`}>
                      <Icon className="h-4 w-4" aria-hidden />
                    </span>
                    <span className="text-sm font-bold leading-tight text-slate-900">{name(t.technique, mode)}</span>
                  </div>
                  <div className="mt-2">
                    <IntensityMeter technique={t.technique} intensity={t.intensity} />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* The user's text with the tricks highlighted */}
        {canHighlight && (
          <div className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200">
            <button
              type="button"
              onClick={() => setShowText((s) => !s)}
              aria-expanded={showText}
              className="flex w-full items-center justify-between text-left font-bold text-slate-900"
            >
              <span>Your {source === 'call' ? 'call description' : 'message'}, with the tricks highlighted</span>
              <ChevronDown className={`h-5 w-5 transition ${showText ? 'rotate-180' : ''}`} aria-hidden />
            </button>
            {showText && (
              <div className="mt-3">
                <HighlightedText text={text} tactics={detected} mode={mode} />
              </div>
            )}
          </div>
        )}

        {/* Detail for every detected trick */}
        {detected.length > 0 && (
          <ul className="space-y-3">
            {detected.map((t) => {
              const Icon = TECHNIQUE_ICON[t.technique] ?? Info;
              const color = TECHNIQUE_COLOR[t.technique];
              return (
                <li key={t.technique} className={`rounded-2xl bg-white p-4 ring-2 ${color?.ring}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                      <span className={`grid h-9 w-9 place-items-center rounded-xl ${color?.chip}`}>
                        <Icon className="h-5 w-5" aria-hidden />
                      </span>
                      {name(t.technique, mode)}
                      {!detailed && <span className="text-sm font-medium text-slate-500">({t.technique})</span>}
                    </h3>
                    <IntensityMeter technique={t.technique} intensity={t.intensity} />
                  </div>
                  {t.evidence && (
                    <blockquote className="mt-3 flex gap-2 rounded-xl bg-slate-50 p-3 text-slate-800">
                      <Quote className={`h-4 w-4 shrink-0 ${color?.text}`} aria-hidden />
                      <span>
                        <span className="italic">&ldquo;{t.evidence}&rdquo;</span>
                        {detailed && (
                          <span className="ml-2 text-xs font-semibold text-slate-500">
                            {t.evidence_in_text ? '✓ quoted from your text' : '(AI paraphrase)'}
                          </span>
                        )}
                      </span>
                    </blockquote>
                  )}
                  <p className="mt-3 text-slate-800">
                    <span className="font-semibold">How it works on you: </span>
                    {t.explanation}
                  </p>
                  {t.counter_tip && (
                    <p className="mt-2 flex gap-2 rounded-xl bg-emerald-50 p-3 text-emerald-900">
                      <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
                      <span>
                        <span className="font-semibold">How to protect yourself: </span>
                        {t.counter_tip}
                      </span>
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        {detailed && detected.length < tactics.length && (
          <div>
            <h3 className="font-bold text-slate-900">Not found</h3>
            <ul className="mt-2 space-y-1 text-slate-600">
              {tactics
                .filter((t) => !t.detected)
                .map((t) => (
                  <li key={t.technique}>
                    <span className="font-semibold">{t.technique}:</span> {t.explanation}
                  </li>
                ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
