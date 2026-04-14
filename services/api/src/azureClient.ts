import { DefaultAzureCredential } from '@azure/identity';

const AZURE_AI_ENDPOINT = process.env.AZURE_AI_ENDPOINT;

if (!AZURE_AI_ENDPOINT) {
  throw new Error('AZURE_AI_ENDPOINT environment variable is required');
}

const credential = new DefaultAzureCredential();
const SCOPE = 'https://cognitiveservices.azure.com/.default';

const baseUrl = AZURE_AI_ENDPOINT.replace(/\/+$/, '');

interface TextAnalyticsRequest {
  kind: string;
  analysisInput: {
    documents: { id: string; language?: string; text: string }[];
  };
  parameters?: Record<string, unknown>;
}

interface TextAnalyticsTask {
  kind: string;
  parameters?: Record<string, unknown>;
}

export async function callTextAnalytics(
  body: TextAnalyticsRequest,
  apiVersion = '2024-11-15-preview',
): Promise<Record<string, unknown>> {
  const token = await credential.getToken(SCOPE);
  const url = `${baseUrl}/language/:analyze-text?api-version=${apiVersion}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errorBody = await res.text();
    throw new Error(`Azure AI error ${res.status}: ${errorBody}`);
  }

  return res.json() as Promise<Record<string, unknown>>;
}

async function getAuthHeaders(): Promise<Record<string, string>> {
  const token = await credential.getToken(SCOPE);
  return {
    Authorization: `Bearer ${token.token}`,
    'Content-Type': 'application/json',
  };
}

export async function callTextAnalyticsJob(
  body: { tasks: TextAnalyticsTask[]; analysisInput: { documents: { id: string; language?: string; text: string }[] } },
  apiVersion = '2024-11-15-preview',
  pollIntervalMs = 1000,
  maxPollAttempts = 60,
): Promise<Record<string, unknown>> {
  const headers = await getAuthHeaders();
  const url = `${baseUrl}/language/analyze-text/jobs?api-version=${apiVersion}`;

  const submitRes = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });

  if (!submitRes.ok) {
    const errorBody = await submitRes.text();
    throw new Error(`Azure AI error ${submitRes.status}: ${errorBody}`);
  }

  const operationLocation = submitRes.headers.get('operation-location');
  if (!operationLocation) {
    throw new Error('No operation-location header in job response');
  }

  for (let i = 0; i < maxPollAttempts; i++) {
    await new Promise((r) => setTimeout(r, pollIntervalMs));
    const pollHeaders = await getAuthHeaders();
    const pollRes = await fetch(operationLocation, { headers: pollHeaders });
    if (!pollRes.ok) {
      const errorBody = await pollRes.text();
      throw new Error(`Azure AI poll error ${pollRes.status}: ${errorBody}`);
    }
    const result = (await pollRes.json()) as Record<string, unknown>;
    const status = result.status as string;
    if (status === 'succeeded') {
      return result;
    }
    if (status === 'failed' || status === 'cancelled') {
      throw new Error(`Azure AI job ${status}: ${JSON.stringify(result)}`);
    }
  }

  throw new Error('Azure AI job timed out');
}

export function makeDocuments(text: string, language?: string) {
  const doc: { id: string; text: string; language?: string } = { id: '1', text };
  if (language) {
    doc.language = language;
  }
  return { documents: [doc] };
}
