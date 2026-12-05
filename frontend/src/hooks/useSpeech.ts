import { useCallback, useEffect, useRef, useState } from 'react';

export type SpeechStatus = 'idle' | 'speaking' | 'paused' | 'blocked' | 'unsupported';

const synth: SpeechSynthesis | null =
  typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;

// Calm, natural-sounding English voices commonly available across browsers / OSes.
const PREFERRED_VOICES = [
  'Microsoft Aria Online',
  'Microsoft Jenny Online',
  'Microsoft Sonia Online',
  'Google UK English Female',
  'Google US English',
  'Samantha',
  'Karen',
  'Moira',
  'Serena',
  'Microsoft Zira',
  'Microsoft Hazel',
];

function pickVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  const english = voices.filter((v) => v.lang?.toLowerCase().startsWith('en'));
  for (const name of PREFERRED_VOICES) {
    const v = english.find((voice) => voice.name.includes(name));
    if (v) return v;
  }
  return english.find((v) => v.default) ?? english[0] ?? null;
}

function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  if (!synth) return Promise.resolve([]);
  const now = synth.getVoices();
  if (now.length) return Promise.resolve(now);
  return new Promise((resolve) => {
    const done = () => {
      synth.removeEventListener('voiceschanged', done);
      resolve(synth.getVoices());
    };
    synth.addEventListener('voiceschanged', done);
    setTimeout(done, 1200);
  });
}

/** Split long text into sentence-sized chunks: Chrome silently stops very long utterances. */
function chunkText(text: string, max = 220): string[] {
  const sentences = text.replace(/\s+/g, ' ').trim().match(/[^.!?]+[.!?]*\s*/g) ?? [text];
  const chunks: string[] = [];
  let current = '';
  for (const s of sentences) {
    if ((current + s).length > max && current) {
      chunks.push(current.trim());
      current = '';
    }
    current += s;
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks;
}

export function useSpeech() {
  const [status, setStatus] = useState<SpeechStatus>(synth ? 'idle' : 'unsupported');
  const generation = useRef(0); // ignore events from cancelled speech
  const blockTimer = useRef<number | undefined>(undefined);

  const clearBlockTimer = () => {
    if (blockTimer.current) window.clearTimeout(blockTimer.current);
    blockTimer.current = undefined;
  };

  /** Call synchronously inside a click handler, so later async speech is allowed (iOS / Safari). */
  const prime = useCallback(() => {
    if (!synth) return;
    try {
      synth.cancel();
      const u = new SpeechSynthesisUtterance(' ');
      u.volume = 0;
      synth.speak(u);
    } catch {
      /* ignore */
    }
  }, []);

  const stop = useCallback(() => {
    generation.current += 1;
    clearBlockTimer();
    synth?.cancel();
    setStatus(synth ? 'idle' : 'unsupported');
  }, []);

  const speak = useCallback(async (text: string, opts: { rate?: number } = {}) => {
    if (!synth || !text.trim()) return;
    synth.cancel(); // never overlap two warnings
    clearBlockTimer();
    const gen = ++generation.current;
    const voice = pickVoice(await loadVoices());
    if (gen !== generation.current) return; // superseded while loading voices

    let started = false;
    const chunks = chunkText(text);
    chunks.forEach((chunk, i) => {
      const u = new SpeechSynthesisUtterance(chunk);
      if (voice) u.voice = voice;
      u.lang = voice?.lang ?? 'en-GB';
      u.rate = opts.rate ?? 0.9;
      u.pitch = 1;
      u.volume = 1;
      u.onstart = () => {
        if (gen !== generation.current) return;
        started = true;
        clearBlockTimer();
        setStatus('speaking');
      };
      u.onerror = (e) => {
        if (gen !== generation.current) return;
        if (e.error === 'interrupted' || e.error === 'canceled') return;
        clearBlockTimer();
        synth.cancel();
        setStatus(e.error === 'not-allowed' ? 'blocked' : 'idle');
      };
      if (i === chunks.length - 1) {
        u.onend = () => {
          if (gen === generation.current) setStatus('idle');
        };
      }
      synth.speak(u);
    });
    if (synth.paused) synth.resume();

    // If nothing started after a short wait, the browser has blocked autoplay.
    blockTimer.current = window.setTimeout(() => {
      if (gen === generation.current && !started && !synth.speaking) {
        synth.cancel();
        setStatus('blocked');
      }
    }, 2500);
  }, []);

  const pause = useCallback(() => {
    if (!synth) return;
    synth.pause();
    setStatus('paused');
  }, []);

  const resume = useCallback(() => {
    if (!synth) return;
    synth.resume();
    setStatus('speaking');
  }, []);

  // Stop talking when the user leaves the page.
  useEffect(() => () => {
    generation.current += 1;
    clearBlockTimer();
    synth?.cancel();
  }, []);

  return { status, supported: !!synth, speak, stop, pause, resume, prime };
}
