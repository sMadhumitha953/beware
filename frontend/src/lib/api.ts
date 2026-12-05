import type { AnalysisResult, Mode, Source, UrlAnalysis } from './types';

// In production VITE_API_URL is the deployed backend (e.g. https://beware-api.vercel.app), set in Vercel.
// In development it is empty and Vite proxies /api to localhost:8000.
const API_BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '');

export const MAX_CHARS = 5000;

export class ApiError extends Error {}

async function postJson<T>(path: string, body: unknown, check: (d: unknown) => d is T, signal?: AbortSignal): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal,
    });
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw err;
    throw new ApiError(
      'We could not connect to the Beware service. Please check your internet connection and try again.',
    );
  }

  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    /* handled below */
  }

  if (!res.ok) {
    const detail = (data as { detail?: unknown } | null)?.detail;
    throw new ApiError(typeof detail === 'string' ? detail : 'Something went wrong while checking. Please try again.');
  }
  if (!check(data)) {
    throw new ApiError('We received an unexpected answer. Please try again.');
  }
  return data;
}

export function analyzeMessage(text: string, mode: Mode, source: Source, signal?: AbortSignal): Promise<AnalysisResult> {
  return postJson('/api/analyze', { text, mode, source }, isResult, signal);
}

export function analyzeUrl(url: string, mode: Mode, signal?: AbortSignal): Promise<UrlAnalysis> {
  return postJson('/api/analyze-url', { url, mode }, isUrlResult, signal);
}

function isResult(d: unknown): d is AnalysisResult {
  const r = d as AnalysisResult;
  return (
    !!r &&
    typeof r.risk_level === 'string' &&
    typeof r.risk_score === 'number' &&
    typeof r.voice_warning_script === 'string' &&
    Array.isArray(r.detected_manipulation_tactics) &&
    Array.isArray(r.safety_recommendations) &&
    Array.isArray(r.link_checks) &&
    !!r.sender_analysis
  );
}

function isUrlResult(d: unknown): d is UrlAnalysis {
  const r = d as UrlAnalysis;
  return !!r && typeof r.risk_level === 'string' && Array.isArray(r.flags) && typeof r.voice_warning_script === 'string';
}
