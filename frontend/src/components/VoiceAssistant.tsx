import { Pause, Play, RotateCcw, Square, Volume2, VolumeX } from 'lucide-react';
import type { SpeechStatus } from '../hooks/useSpeech';

interface Props {
  status: SpeechStatus;
  script: string;
  onPlay: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
}

function SpeakingBars() {
  return (
    <span className="flex h-6 items-end gap-1" aria-hidden>
      {[0, 0.15, 0.3, 0.45].map((d) => (
        <span key={d} className="soundbar h-full w-1.5 rounded-full bg-blue-600" style={{ animationDelay: `${d}s` }} />
      ))}
    </span>
  );
}

const btn =
  'flex items-center justify-center gap-2 rounded-2xl px-4 py-3 font-bold transition disabled:cursor-not-allowed disabled:opacity-40';

export function VoiceAssistant({ status, script, onPlay, onPause, onResume, onStop }: Props) {
  const speaking = status === 'speaking';
  const paused = status === 'paused';
  const active = speaking || paused;

  return (
    <section aria-labelledby="voice-heading" className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 id="voice-heading" className="flex items-center gap-2 text-xl font-bold text-slate-900">
          <Volume2 className="h-6 w-6 text-blue-600" aria-hidden /> Voice safety assistant
        </h2>
        <div aria-live="polite" className="flex items-center gap-2 text-sm font-semibold">
          {speaking && (
            <>
              <SpeakingBars />
              <span className="text-blue-700">Speaking&hellip;</span>
            </>
          )}
          {paused && <span className="text-slate-600">Paused</span>}
        </div>
      </div>

      {status === 'blocked' && (
        <div role="alert" className="mt-4 rounded-2xl bg-blue-50 p-4 text-blue-900 ring-1 ring-blue-200">
          <p className="font-bold">Tap the button below to hear your warning.</p>
          <p className="mt-1">Your browser needs one tap from you before it can play sound.</p>
        </div>
      )}
      {status === 'unsupported' && (
        <div className="mt-4 flex gap-2 rounded-2xl bg-slate-100 p-4 text-slate-700">
          <VolumeX className="h-5 w-5 shrink-0" aria-hidden />
          <p>This browser cannot read text aloud. Please read the warning below.</p>
        </div>
      )}

      {status !== 'unsupported' && (
        <div className="mt-4 space-y-3">
          {!active && (
            <button
              type="button"
              onClick={onPlay}
              className={`${btn} w-full py-4 text-xl text-white ${
                status === 'blocked' ? 'animate-pulse bg-blue-600 hover:bg-blue-700' : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              <Play className="h-6 w-6" aria-hidden /> Play Warning
            </button>
          )}
          <div className="grid grid-cols-3 gap-2">
            {paused ? (
              <button type="button" onClick={onResume} className={`${btn} bg-blue-50 text-blue-800 hover:bg-blue-100`}>
                <Play className="h-5 w-5" aria-hidden /> Resume
              </button>
            ) : (
              <button
                type="button"
                onClick={onPause}
                disabled={!speaking}
                className={`${btn} bg-slate-100 text-slate-800 hover:bg-slate-200`}
              >
                <Pause className="h-5 w-5" aria-hidden /> Pause
              </button>
            )}
            <button
              type="button"
              onClick={onStop}
              disabled={!active}
              className={`${btn} bg-slate-100 text-slate-800 hover:bg-slate-200`}
            >
              <Square className="h-5 w-5" aria-hidden /> Stop
            </button>
            <button type="button" onClick={onPlay} className={`${btn} bg-slate-100 text-slate-800 hover:bg-slate-200`}>
              <RotateCcw className="h-5 w-5" aria-hidden /> Replay
            </button>
          </div>
        </div>
      )}

      <details className="group mt-4 rounded-2xl bg-slate-50 p-4" open>
        <summary className="cursor-pointer font-semibold text-slate-700">What the assistant says</summary>
        <p className="mt-2 whitespace-pre-line leading-relaxed text-slate-700">{script}</p>
      </details>
    </section>
  );
}
