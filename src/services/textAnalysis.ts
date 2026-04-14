import { AnalysisFeature, AnalysisResult } from '../types';

const API_BASE = import.meta.env.VITE_API_BASE || '';

export async function analyzeText(
  feature: AnalysisFeature,
  text: string,
  signal?: AbortSignal,
): Promise<AnalysisResult> {
  const res = await fetch(`${API_BASE}/api/analyze/${feature}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
    signal,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(body.error || `API error: ${res.status}`);
  }

  return res.json();
}
