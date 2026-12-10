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
├── src/                     # SPA (React + Vite) source
│   ├── pages/               # WelcomeScreen, FeaturesScreen, AnalyzeScreen
│   ├── services/            # Azure AI Language API client
│   ├── App.tsx              # Router
│   ├── index.css            # Global kiosk styles
│   ├── main.tsx             # Entry point
│   └── types.ts             # TypeScript types
├── services/api/            # Express API backend
│   ├── src/                 # API source (routes, Azure AI client)
│   ├── Dockerfile           # API container image
│   └── package.json
├── infra/                   # Azure Bicep IaC templates
│   ├── main.bicep           # Orchestrator template
│   ├── main.bicepparam      # Parameter file
│   └── modules/             # ACR, ACA, Identity modules
├── .github/workflows/       # GitHub Actions CI/CD
│   └── deploy.yml           # Deploy to Azure Container Apps
├── Dockerfile               # SPA multi-stage build (Node → nginx)
├── nginx.conf               # SPA serving + API proxy config
└── .env.example             # Environment variable template
```

## Deploying to Azure Container Apps

This project includes Infrastructure as Code (Bicep) and a GitHub Actions workflow
to deploy to Azure Container Apps with OIDC authentication and Managed Identity.

### Prerequisites

1. An **Azure subscription** with an existing **resource group**
2. An **Azure AI Language** resource provisioned in that resource group
3. An **Azure AD App Registration** with a federated credential for GitHub Actions OIDC:
   - Issuer: `https://token.actions.githubusercontent.com`
   - Subject: `repo:jenschristianschroder/demo-text-understanding:ref:refs/heads/main`
   - Audience: `api://AzureADTokenExchange`

### GitHub Secrets

Configure the following repository secrets (or environment secrets under the `production` environment):

| Secret | Description |
|--------|-------------|
| `AZURE_CLIENT_ID` | App registration (service principal) client ID |
| `AZURE_TENANT_ID` | Azure AD tenant ID |
| `AZURE_SUBSCRIPTION_ID` | Azure subscription ID |
| `AZURE_RESOURCE_GROUP` | Name of the existing resource group |
| `AZURE_AI_ENDPOINT` | Azure AI Language endpoint URL |
| `AZURE_AI_RESOURCE_ID` | Full resource ID of the Azure AI Language resource |

### How It Works

On every push to `main`, the workflow:

1. Logs in to Azure via OIDC (no stored secrets)
2. Deploys Bicep templates to create/update infrastructure (ACR, Container Apps Environment, Managed Identity, Container Apps)
3. Builds and pushes Docker images for the API and SPA to Azure Container Registry
4. Updates the Container Apps with the new image tags

The API authenticates to Azure AI Language at runtime using a **User-Assigned Managed Identity** — no API keys are stored or deployed.

After deploying the patched SPA image, verify the new revision is healthy and
receiving traffic. If the Container App uses multiple-revision mode, deactivate
old revisions only after the new revision is healthy and traffic has been
shifted to it; otherwise they can continue running the old image.

### Infrastructure

```
infra/
├── main.bicep              # Orchestrator template
├── main.bicepparam         # Parameter file
└── modules/
    ├── acr.bicep           # Azure Container Registry
    ├── aca-environment.bicep # Container Apps Environment + Log Analytics
    ├── aca-api.bicep       # API Container App (internal ingress)
    ├── aca-spa.bicep       # SPA Container App (external ingress)
    └── identity.bicep      # User-Assigned Managed Identity + role assignment
```

## Registering with Demo Kiosk

Add this app as a demo in the kiosk registry:

| Field | Value |
|-------|-------|
| Title | Text Understanding |
| Tags | Language |
| Demo URL | `https://<your-deployment-url>` |
| Launch Mode | `newTab` or `sameTab` |
