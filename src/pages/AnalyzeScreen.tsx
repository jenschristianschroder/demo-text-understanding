import React, { useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { FEATURES, AnalysisFeature, AnalysisResult } from '../types';
import { analyzeText } from '../services/textAnalysis';
import './AnalyzeScreen.css';

const SAMPLE_TEXTS: Record<AnalysisFeature, string> = {
  sentiment:
    'I absolutely love the new features in this product! The user interface is intuitive and the performance has improved dramatically. However, the documentation could use some work.',
  keyPhrases:
    'Azure AI Language provides natural language processing capabilities including sentiment analysis, key phrase extraction, named entity recognition, and language detection for over 100 languages.',
  entities:
    'Microsoft was founded by Bill Gates and Paul Allen in Albuquerque, New Mexico on April 4, 1975. The company later moved its headquarters to Redmond, Washington.',
  languageDetection:
    'Bonjour le monde! Azure AI peut détecter la langue de ce texte automatiquement grâce à ses capacités avancées de traitement du langage naturel.',
  piiDetection:
    'My name is John Smith and my email is john.smith@example.com. My phone number is 555-123-4567 and I live at 123 Main Street, Seattle, WA 98101.',
  summarization:
    'Azure AI services provide a comprehensive suite of artificial intelligence capabilities that enable developers to build intelligent applications. The platform includes pre-built models for vision, speech, language, and decision-making tasks. With Azure AI, businesses can automate document processing, create conversational interfaces, analyze customer feedback at scale, and build custom models tailored to specific industry needs. The services are designed to be accessible to developers of all skill levels, with both no-code and code-first options available. Security and compliance are built in, with enterprise-grade data protection and responsible AI practices.',
  opinionMining:
    'The food at the restaurant was delicious but the service was slow. The ambiance was wonderful and the prices were reasonable.',
};

const AnalyzeScreen: React.FC = () => {
  const { feature } = useParams<{ feature: string }>();

  const [inputText, setInputText] = useState('');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const featureId = feature as AnalysisFeature;
  const featureInfo = FEATURES.find((f) => f.id === featureId);
  const featureLabel = featureInfo?.label ?? 'Analysis';

  const handleAnalyze = async () => {
    if (!inputText.trim()) return;
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await analyzeText(featureId, inputText, controller.signal);
      if (!controller.signal.aborted) {
        setResult(data);
      }
    } catch (err) {
      if (controller.signal.aborted) return;
      console.error('Analysis failed:', err);
      setError('Analysis failed. Check your Azure AI configuration and try again.');
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  };

  const handleLoadSample = () => {
    setInputText(SAMPLE_TEXTS[featureId] ?? '');
    setResult(null);
    setError(null);
  };

  const handleClear = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setInputText('');
    setResult(null);
    setError(null);
    setLoading(false);
  };

  return (
    <div className="analyze-screen">
      <div className="analyze-content kiosk-container">
        <h1 className="analyze-title">{featureLabel}</h1>
        <p className="analyze-subtitle">{featureInfo?.description}</p>

        <div className="analyze-input-group">
          <div className="textarea-wrapper">
            <textarea
              className="analyze-textarea"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Enter or paste text to analyze…"
              rows={6}
            />
            {inputText && (
              <button
                className="textarea-clear-btn"
                onClick={handleClear}
                type="button"
                aria-label="Clear text"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            )}
          </div>
          <div className="analyze-actions">
            <button
              className="action-btn action-btn-secondary"
              onClick={handleLoadSample}
              type="button"
            >
              Load Sample
            </button>
            <button
              className="action-btn action-btn-primary"
              onClick={handleAnalyze}
              type="button"
              disabled={loading || !inputText.trim()}
            >
              {loading ? 'Analyzing…' : 'Analyze'}
            </button>
          </div>
        </div>

        {error && <p className="analyze-error">{error}</p>}

        {result && (
          <div className="results-panel">
            <h2 className="results-heading">Results</h2>
            <ResultDisplay result={result} />
          </div>
        )}
      </div>
    </div>
  );
};

const ResultDisplay: React.FC<{ result: AnalysisResult }> = ({ result }) => {
  switch (result.feature) {
    case 'sentiment': {
      const { sentiment, confidenceScores, sentences } = result.data;
      return (
        <div className="result-block">
          <div className="result-badge">{sentiment}</div>
          <div className="confidence-bar-group">
            <ConfidenceBar label="Positive" value={confidenceScores.positive} color="#2e7d32" />
            <ConfidenceBar label="Neutral" value={confidenceScores.neutral} color="#757575" />
            <ConfidenceBar label="Negative" value={confidenceScores.negative} color="#c62828" />
          </div>
          {sentences.length > 1 && (
            <div className="sentences-detail">
              <h3 className="result-subheading">Per-sentence breakdown</h3>
              {sentences.map((s, i) => (
                <div key={i} className="sentence-row">
                  <span className="sentence-text">"{s.text}"</span>
                  <span className="sentence-badge">{s.sentiment}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }
    case 'keyPhrases': {
      const { keyPhrases } = result.data;
      return (
        <div className="result-block">
          {keyPhrases.length === 0 ? (
            <p className="result-empty">No key phrases extracted.</p>
          ) : (
            <div className="tag-list">
              {keyPhrases.map((phrase, i) => (
                <span key={i} className="result-tag">{phrase}</span>
              ))}
            </div>
          )}
        </div>
      );
    }
    case 'entities': {
      const { entities } = result.data;
      return (
        <div className="result-block">
          {entities.length === 0 ? (
            <p className="result-empty">No entities recognized.</p>
          ) : (
            <div className="entity-table">
              <div className="entity-header">
                <span>Entity</span>
                <span>Category</span>
                <span>Confidence</span>
              </div>
              {entities.map((ent, i) => (
                <div key={i} className="entity-row">
                  <span className="entity-text">{ent.text}</span>
                  <span className="entity-category">
                    {ent.category}
                    {ent.subcategory ? ` / ${ent.subcategory}` : ''}
                  </span>
                  <span className="entity-score">{(ent.confidenceScore * 100).toFixed(0)}%</span>
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }
    case 'languageDetection': {
      const { detectedLanguage } = result.data;
      return (
        <div className="result-block">
          <div className="language-result">
            <span className="language-name">{detectedLanguage.name}</span>
            <span className="language-code">{detectedLanguage.iso6391Name}</span>
            <span className="language-confidence">
              {(detectedLanguage.confidenceScore * 100).toFixed(0)}% confidence
            </span>
          </div>
        </div>
      );
    }
    case 'piiDetection': {
      const { redactedText, entities } = result.data;
      return (
        <div className="result-block">
          <h3 className="result-subheading">Redacted Text</h3>
          <p className="redacted-text">{redactedText}</p>
          {entities.length > 0 && (
            <>
              <h3 className="result-subheading">Detected PII</h3>
              <div className="entity-table">
                <div className="entity-header">
                  <span>Text</span>
                  <span>Category</span>
                  <span>Confidence</span>
                </div>
                {entities.map((ent, i) => (
                  <div key={i} className="entity-row">
                    <span className="entity-text">{ent.text}</span>
                    <span className="entity-category">
                      {ent.category}
                      {ent.subcategory ? ` / ${ent.subcategory}` : ''}
                    </span>
                    <span className="entity-score">{(ent.confidenceScore * 100).toFixed(0)}%</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      );
    }
    case 'summarization': {
      const { sentences } = result.data;
      return (
        <div className="result-block">
          {sentences.length === 0 ? (
            <p className="result-empty">No summary generated.</p>
          ) : (
            <div className="summary-sentences">
              {sentences.map((s, i) => (
                <p key={i} className="summary-sentence">{s.text}</p>
              ))}
            </div>
          )}
        </div>
      );
    }
    case 'opinionMining': {
      const { sentences } = result.data;
      return (
        <div className="result-block">
          {sentences.length === 0 ? (
            <p className="result-empty">No opinions found.</p>
          ) : (
            <div className="sentences-detail">
              {sentences.map((s, i) => (
                <div key={i} className="opinion-sentence">
                  <div className="sentence-row">
                    <span className="sentence-text">"{s.text}"</span>
                    <span className="sentence-badge">{s.sentiment}</span>
                  </div>
                  {s.targets && s.targets.length > 0 && (
                    <div className="opinion-targets">
                      {s.targets.map((target, ti) => (
                        <div key={ti} className="opinion-target">
                          <div className="opinion-target-header">
                            <span className="result-tag">{target.text}</span>
                            <span className="sentence-badge">{target.sentiment}</span>
                          </div>
                          {target.assessments && target.assessments.length > 0 && (
                            <div className="opinion-assessments">
                              {target.assessments.map((assessment, ai) => (
                                <span key={ai} className="opinion-assessment">
                                  {assessment.text} <span className="sentence-badge">{assessment.sentiment}</span>
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }
    default:
      return null;
  }
};

const ConfidenceBar: React.FC<{ label: string; value: number; color: string }> = ({
  label,
  value,
  color,
}) => (
  <div className="confidence-row">
    <span className="confidence-label">{label}</span>
    <div className="confidence-track">
      <div
        className="confidence-fill"
        style={{ width: `${(value * 100).toFixed(0)}%`, backgroundColor: color }}
      />
    </div>
    <span className="confidence-value">{(value * 100).toFixed(0)}%</span>
  </div>
);

export default AnalyzeScreen;
