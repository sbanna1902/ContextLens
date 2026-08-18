import { RepositorySummary, AnalyzeResponse, HealthResponse } from '../types';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export async function fetchHealth(): Promise<HealthResponse> {
  const res = await fetch(`${API_BASE}/api/health`);
  if (!res.ok) {
    throw new Error(`Health check failed: ${res.statusText}`);
  }
  return res.json();
}

export async function fetchRepository(): Promise<RepositorySummary> {
  const res = await fetch(`${API_BASE}/api/repository`);
  if (!res.ok) {
    throw new Error(`Failed to load repository summary: ${res.statusText}`);
  }
  return res.json();
}

export async function analyzeTask(task: string): Promise<AnalyzeResponse> {
  const res = await fetch(`${API_BASE}/api/analyze`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ task }),
  });

  if (!res.ok) {
    let errorDetail = 'Unknown error';
    try {
      const errorJson = await res.json();
      errorDetail = errorJson.detail || JSON.stringify(errorJson);
    } catch {
      errorDetail = res.statusText;
    }
    throw new Error(errorDetail);
  }

  return res.json();
}
