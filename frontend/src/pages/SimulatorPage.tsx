import { ArrowRight, CheckCircle2, Lightbulb, RotateCcw, ShieldCheck, Trophy, Volume2, XCircle } from 'lucide-react';
import { useState } from 'react';
import { TECHNIQUE_ICON } from '../components/techniqueIcons';
import { SCENARIOS, TECHNIQUE_MEANING, type Technique } from '../data/scenarios';
import { useSpeech } from '../hooks/useSpeech';
import { useApp } from '../lib/AppContext';

export default function SimulatorPage() {
  const { mode } = useApp();
  const speech = useSpeech();
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<Technique | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const scenario = SCENARIOS[index];
  const answered = choice !== null;
  const correct = choice === scenario.answer;

  function pick(t: Technique) {
    if (answered) return;
    setChoice(t);
    const right = t === scenario.answer;
    if (right) setScore((s) => s + 1);
    void speech.speak(
      `${right ? 'Well done! That is right.' : `Good try. The main trick here is ${scenario.answer}.`} ${scenario.why} ${scenario.safeAction}`,
      { rate: mode === 'simple' ? 0.88 : 0.95 },
    );
  }

  function next() {
    speech.stop();
    setChoice(null);
    if (index + 1 >= SCENARIOS.length) setFinished(true);
    else setIndex(index + 1);
  }

  function restart() {
    speech.stop();
    setIndex(0);
    setChoice(null);
    setScore(0);
    setFinished(false);
  }

  if (finished) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
        <Trophy className="mx-auto h-16 w-16 text-amber-500" aria-hidden />
        <h1 className="mt-4 text-3xl font-bold text-slate-900">Practice complete!</h1>
        <p className="mt-2 text-xl text-slate-700">
          You spotted the main trick in <strong>{score}</strong> of {SCENARIOS.length} scenarios.
        </p>
        <p className="mt-4 text-slate-600">
          Remember: scammers use fear, rushing, fake authority, secrecy, emotions and money requests. When you notice
          any of these, pause and check with someone you trust.
        </p>
        <button
          type="button"
          onClick={restart}
          className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-6 py-3 text-lg font-bold text-white hover:bg-blue-700"
        >
          <RotateCcw className="h-5 w-5" aria-hidden /> Practise again
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Scam practice</h1>
        <p className="mt-2 text-lg text-slate-600">
          These messages are made up and safe. Read each one and choose the trick the scammer is using.
        </p>
      </div>

      <div className="flex items-center justify-between text-sm font-semibold text-slate-600">
        <span>
          Scenario {index + 1} of {SCENARIOS.length}
        </span>
        <span>Score: {score}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-200" aria-hidden>
        <div
          className="h-full rounded-full bg-blue-600 transition-all"
          style={{ width: `${((index + (answered ? 1 : 0)) / SCENARIOS.length) * 100}%` }}
        />
      </div>

      <article className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
        <h2 className="text-xl font-bold text-slate-900">{scenario.title}</h2>
        <div className="mt-3 rounded-2xl bg-slate-100 p-4">
          <p className="text-sm font-semibold text-slate-500">
            {scenario.channel} · From: {scenario.sender}
          </p>
          <p className="mt-2 text-lg leading-relaxed text-slate-900">{scenario.message}</p>
        </div>

        <fieldset className="mt-5">
          <legend className="text-lg font-bold text-slate-900">{scenario.question}</legend>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {scenario.options.map((opt) => {
              const Icon = TECHNIQUE_ICON[opt];
              const isAnswer = opt === scenario.answer;
              const isChoice = opt === choice;
              let cls = 'bg-white ring-slate-200 hover:ring-blue-400 hover:bg-blue-50';
              if (answered && isAnswer) cls = 'bg-emerald-50 ring-emerald-500';
              else if (answered && isChoice) cls = 'bg-orange-50 ring-orange-400';
              else if (answered) cls = 'bg-white ring-slate-200 opacity-60';
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={answered}
                  onClick={() => pick(opt)}
                  className={`flex items-start gap-3 rounded-2xl p-4 text-left ring-2 transition ${cls}`}
                >
                  <Icon className="mt-0.5 h-6 w-6 shrink-0 text-blue-700" aria-hidden />
                  <span>
                    <span className="block font-bold text-slate-900">{opt}</span>
                    <span className="block text-sm text-slate-600">{TECHNIQUE_MEANING[opt]}</span>
                  </span>
                  {answered && isAnswer && <CheckCircle2 className="ml-auto h-6 w-6 shrink-0 text-emerald-600" aria-label="Correct answer" />}
                  {answered && isChoice && !isAnswer && <XCircle className="ml-auto h-6 w-6 shrink-0 text-orange-600" aria-label="Your answer" />}
                </button>
              );
            })}
          </div>
        </fieldset>

        {answered && (
          <div className="mt-5 space-y-4" aria-live="polite">
            <div className={`rounded-2xl p-4 ring-1 ${correct ? 'bg-emerald-50 ring-emerald-200' : 'bg-blue-50 ring-blue-200'}`}>
              <p className="text-lg font-bold text-slate-900">
                {correct ? 'Well done! That’s right.' : `Good try! The main trick here is ${scenario.answer}.`}
              </p>
              <p className="mt-2 text-slate-800">{scenario.why}</p>
              {scenario.alsoUsed.length > 0 && (
                <p className="mt-2 text-slate-700">
                  <span className="font-semibold">Other tricks used:</span> {scenario.alsoUsed.join(', ')}.
                </p>
              )}
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <h3 className="flex items-center gap-2 font-bold text-slate-900">
                <Lightbulb className="h-5 w-5 text-amber-500" aria-hidden /> Warning signs in this message
              </h3>
              <ul className="mt-2 list-disc space-y-1 pl-6 text-slate-700">
                {scenario.redFlags.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <p className="mt-3 flex gap-2 font-semibold text-emerald-800">
                <ShieldCheck className="h-5 w-5 shrink-0" aria-hidden /> {scenario.safeAction}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              {speech.supported && (
                <button
                  type="button"
                  onClick={() =>
                    speech.status === 'speaking'
                      ? speech.stop()
                      : void speech.speak(`${scenario.why} ${scenario.safeAction}`, { rate: mode === 'simple' ? 0.88 : 0.95 })
                  }
                  className="inline-flex items-center gap-2 rounded-2xl bg-slate-100 px-5 py-3 font-bold text-slate-800 hover:bg-slate-200"
                >
                  <Volume2 className="h-5 w-5" aria-hidden /> {speech.status === 'speaking' ? 'Stop reading' : 'Read aloud'}
                </button>
              )}
              <button
                type="button"
                onClick={next}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-blue-600 px-5 py-3 text-lg font-bold text-white hover:bg-blue-700"
              >
                {index + 1 >= SCENARIOS.length ? 'See my score' : 'Next scenario'} <ArrowRight className="h-5 w-5" aria-hidden />
              </button>
            </div>
          </div>
        )}
      </article>
    </div>
  );
}
