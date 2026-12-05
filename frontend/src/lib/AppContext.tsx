import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { AnalysisResult, Mode, Source } from './types';

interface AppState {
  mode: Mode;
  setMode: (m: Mode) => void;
  result: AnalysisResult | null;
  resultId: number;
  /** The exact text that was analysed, kept in memory only so tricks can be highlighted in it. */
  analyzedText: string;
  setResult: (r: AnalysisResult | null, text?: string) => void;
  draft: string;
  setDraft: (t: string) => void;
  callDraft: string;
  setCallDraft: (t: string) => void;
  lastSource: Source;
}

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<Mode>(() =>
    localStorage.getItem('beware-mode') === 'detailed' ? 'detailed' : 'simple',
  );
  // Results and messages live only in memory: nothing private is saved to the device.
  const [result, setResultState] = useState<AnalysisResult | null>(null);
  const [resultId, setResultId] = useState(0);
  const [draft, setDraft] = useState('');
  const [callDraft, setCallDraft] = useState('');
  const [analyzedText, setAnalyzedText] = useState('');

  useEffect(() => {
    document.documentElement.dataset.mode = mode;
    localStorage.setItem('beware-mode', mode);
  }, [mode]);

  const setResult = (r: AnalysisResult | null, text = '') => {
    setResultState(r);
    setAnalyzedText(text);
    if (r) setResultId((id) => id + 1);
  };

  return (
    <AppContext.Provider value={{
        mode,
        setMode: setModeState,
        result,
        resultId,
        analyzedText,
        setResult,
        draft,
        setDraft,
        callDraft,
        setCallDraft,
        lastSource: result?.source ?? 'message',
      }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
