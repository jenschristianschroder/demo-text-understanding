# Text Understanding — Azure AI Demo

A touch-first demo app showcasing Azure AI Language text analysis capabilities,
built for use with the [Demo Kiosk](https://github.com/jenschristianschroder/demo-kiosk).

## Features

- **Sentiment Analysis** — Detect positive, negative, neutral, or mixed sentiment
- **Key Phrase Extraction** — Extract the most important phrases from text
- **Named Entity Recognition** — Identify people, places, organizations, and more
- **Language Detection** — Detect the language of input text
- **PII Detection** — Identify personally identifiable information
- **Summarization** — Generate a concise summary of the text

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v20+
- [Docker](https://www.docker.com/) (for container builds)
- Azure AI Language resource (endpoint + key)

### Configuration

Copy `.env.example` to `.env` and fill in your Azure AI Language credentials:

```
VITE_AZURE_AI_ENDPOINT=https://<your-resource>.cognitiveservices.azure.com
VITE_AZURE_AI_KEY=<your-key>
```

### Run Locally (Development)

```bash
npm install
npm run dev
```

Open: [http://localhost:3000](http://localhost:3000)

### Run Locally (Docker)

```bash
docker build \
  --build-arg VITE_AZURE_AI_ENDPOINT=https://<your-resource>.cognitiveservices.azure.com \
  --build-arg VITE_AZURE_AI_KEY=<your-key> \
  -t text-understanding .
docker run -p 3000:80 text-understanding
```

## Project Structure

```
├── src/
│   ├── pages/           # WelcomeScreen, FeaturesScreen, AnalyzeScreen
│   ├── services/        # Azure AI Language API client
│   ├── App.tsx          # Router
│   ├── index.css        # Global kiosk styles
│   ├── main.tsx         # Entry point
│   └── types.ts         # TypeScript types
├── public/
│   └── images/          # Static assets (Microsoft logo)
├── Dockerfile           # Multi-stage build (Node → nginx)
├── nginx.conf           # SPA serving config
└── .env.example         # Environment variable template
```

## Registering with Demo Kiosk

Add this app as a demo in the kiosk registry:

| Field | Value |
|-------|-------|
| Title | Text Understanding |
| Tags | Language |
| Demo URL | `https://<your-deployment-url>` |
| Launch Mode | `newTab` or `sameTab` |
