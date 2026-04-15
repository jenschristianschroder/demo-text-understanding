import { Router, Request, Response } from 'express';
import { callTextAnalytics, callTextAnalyticsJob, makeDocuments } from '../azureClient.js';

export const analyzeRouter = Router();

const VALID_FEATURES = [
  'sentiment',
  'keyPhrases',
  'entities',
  'languageDetection',
  'piiDetection',
  'summarization',
  'opinionMining',
] as const;

type Feature = (typeof VALID_FEATURES)[number];

const FEATURE_TO_KIND: Record<Feature, string> = {
  sentiment: 'SentimentAnalysis',
  keyPhrases: 'KeyPhraseExtraction',
  entities: 'EntityRecognition',
  languageDetection: 'LanguageDetection',
  piiDetection: 'PiiEntityRecognition',
  summarization: 'ExtractiveSummarization',
  opinionMining: 'SentimentAnalysis',
};

analyzeRouter.post('/:feature', async (req: Request, res: Response): Promise<void> => {
  const feature = req.params.feature as string;

  if (!VALID_FEATURES.includes(feature as Feature)) {
    res.status(400).json({ error: `Invalid feature: ${feature}` });
    return;
  }

  const { text } = req.body as { text?: string };
  if (!text || typeof text !== 'string' || text.trim().length === 0) {
    res.status(400).json({ error: 'Request body must include a non-empty "text" field' });
    return;
  }

  if (text.length > 125_000) {
    res.status(400).json({ error: 'Text exceeds maximum length of 125,000 characters' });
    return;
  }

  const kind = FEATURE_TO_KIND[feature as Feature];
  const language = feature === 'languageDetection' ? undefined : 'en';
  const isAsync = feature === 'summarization';

  try {
    let documents: Record<string, unknown>[] | undefined;

    if (isAsync) {
      const result = await callTextAnalyticsJob({
        analysisInput: makeDocuments(text, language),
        tasks: [{ kind, parameters: { sentenceCount: 3 } }],
      });

      const tasks = result.tasks as { items?: { results?: { documents?: Record<string, unknown>[] } }[] } | undefined;
      documents = tasks?.items?.[0]?.results?.documents;
    } else {
      const parameters: Record<string, unknown> | undefined =
        feature === 'opinionMining' ? { opinionMining: true } : undefined;
      const result = await callTextAnalytics({
        kind,
        analysisInput: makeDocuments(text, language),
        parameters,
      });

      documents = (
        result as { results?: { documents?: Record<string, unknown>[] } }
      ).results?.documents;
    }

    if (!documents || documents.length === 0) {
      res.status(502).json({ error: 'No results returned from Azure AI' });
      return;
    }

    res.json({ feature, data: documents[0] });
  } catch (err) {
    console.error(`Analysis error (${feature}):`, err);
    const message = err instanceof Error ? err.message : 'Unknown error';
    res.status(502).json({ error: message });
  }
});
