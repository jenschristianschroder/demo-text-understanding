export type AnalysisFeature =
  | 'sentiment'
  | 'keyPhrases'
  | 'entities'
  | 'languageDetection'
  | 'piiDetection'
  | 'summarization'
  | 'opinionMining';

export interface FeatureInfo {
  id: AnalysisFeature;
  label: string;
  description: string;
}

export const FEATURES: FeatureInfo[] = [
  {
    id: 'sentiment',
    label: 'Sentiment Analysis',
    description: 'Detect positive, negative, neutral, or mixed sentiment',
  },
  {
    id: 'keyPhrases',
    label: 'Key Phrase Extraction',
    description: 'Extract the most important phrases from text',
  },
  {
    id: 'entities',
    label: 'Named Entity Recognition',
    description: 'Identify people, places, organizations, and more',
  },
  {
    id: 'languageDetection',
    label: 'Language Detection',
    description: 'Detect the language of the input text',
  },
  {
    id: 'piiDetection',
    label: 'PII Detection',
    description: 'Identify personally identifiable information',
  },
  {
    id: 'summarization',
    label: 'Summarization',
    description: 'Generate a concise summary of the text',
  },
  {
    id: 'opinionMining',
    label: 'Opinion Mining',
    description: 'Identify aspects and opinions in text with aspect-level sentiment',
  },
];

export interface SentimentResult {
  sentiment: string;
  confidenceScores: {
    positive: number;
    neutral: number;
    negative: number;
  };
  sentences: {
    text: string;
    sentiment: string;
    confidenceScores: {
      positive: number;
      neutral: number;
      negative: number;
    };
  }[];
}

export interface KeyPhrasesResult {
  keyPhrases: string[];
}

export interface Entity {
  text: string;
  category: string;
  subcategory?: string;
  confidenceScore: number;
}

export interface EntitiesResult {
  entities: Entity[];
}

export interface LanguageDetectionResult {
  detectedLanguage: {
    name: string;
    iso6391Name: string;
    confidenceScore: number;
  };
}

export interface PiiEntity {
  text: string;
  category: string;
  subcategory?: string;
  confidenceScore: number;
  offset: number;
  length: number;
}

export interface PiiDetectionResult {
  redactedText: string;
  entities: PiiEntity[];
}

export interface SummarizationResult {
  sentences: {
    text: string;
    rankScore: number;
  }[];
}

export interface OpinionMiningAssessment {
  text: string;
  sentiment: 'positive' | 'negative';
  confidenceScores: {
    positive: number;
    negative: number;
  };
}

export interface OpinionMiningTarget {
  text: string;
  sentiment: 'positive' | 'negative';
  confidenceScores: {
    positive: number;
    negative: number;
  };
  assessments: OpinionMiningAssessment[];
}

export interface OpinionMiningSentence {
  text: string;
  sentiment: string;
  confidenceScores: {
    positive: number;
    neutral: number;
    negative: number;
  };
  targets: OpinionMiningTarget[];
}

export interface OpinionMiningResult {
  sentiment: string;
  confidenceScores: {
    positive: number;
    neutral: number;
    negative: number;
  };
  sentences: OpinionMiningSentence[];
}

export type AnalysisResult =
  | { feature: 'sentiment'; data: SentimentResult }
  | { feature: 'keyPhrases'; data: KeyPhrasesResult }
  | { feature: 'entities'; data: EntitiesResult }
  | { feature: 'languageDetection'; data: LanguageDetectionResult }
  | { feature: 'piiDetection'; data: PiiDetectionResult }
  | { feature: 'summarization'; data: SummarizationResult }
  | { feature: 'opinionMining'; data: OpinionMiningResult };
