import { ShieldCheck } from 'lucide-react';

export function Logo({ size = 'md' }: { size?: 'md' | 'lg' }) {
  const lg = size === 'lg';
  return (
    <span className="inline-flex items-center gap-2">
      <span
        className={`grid place-items-center rounded-2xl bg-blue-600 text-white shadow-sm ${lg ? 'h-16 w-16' : 'h-10 w-10'}`}
      >
        <ShieldCheck className={lg ? 'h-9 w-9' : 'h-6 w-6'} aria-hidden />
      </span>
      <span className={`font-bold tracking-tight text-slate-900 ${lg ? 'text-4xl' : 'text-xl'}`}>Beware</span>
    </span>
  );
}
