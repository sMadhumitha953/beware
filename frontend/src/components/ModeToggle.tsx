import { BookOpen, Smile } from 'lucide-react';
import { useApp } from '../lib/AppContext';
import type { Mode } from '../lib/types';

const OPTIONS: { value: Mode; label: string; hint: string; Icon: typeof Smile }[] = [
  { value: 'simple', label: 'Simple Mode', hint: 'Big text, easy words', Icon: Smile },
  { value: 'detailed', label: 'Detailed Mode', hint: 'Full analysis & evidence', Icon: BookOpen },
];

export function ModeToggle({ large = false }: { large?: boolean }) {
  const { mode, setMode } = useApp();
  return (
    <div
      role="radiogroup"
      aria-label="Choose how Beware explains things"
      className={`inline-flex rounded-2xl bg-slate-100 p-1 ${large ? 'w-full max-w-md' : ''}`}
    >
      {OPTIONS.map(({ value, label, hint, Icon }) => {
        const active = mode === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={label}
            onClick={() => setMode(value)}
            className={`flex flex-1 items-center justify-center gap-2 rounded-xl font-semibold transition ${
              large ? 'px-4 py-3 text-base' : 'px-3 py-1.5 text-sm'
            } ${active ? 'bg-white text-blue-700 shadow' : 'text-slate-600 hover:text-slate-900'}`}
          >
            <Icon className={large ? 'h-5 w-5' : 'h-4 w-4'} aria-hidden />
            <span className="flex flex-col items-start leading-tight">
              <span className={large ? '' : 'max-[420px]:sr-only'}>{large ? label : label.replace(' Mode', '')}</span>
              {large && <span className="text-xs font-normal text-slate-500">{hint}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}
