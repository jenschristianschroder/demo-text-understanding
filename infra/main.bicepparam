using './main.bicep'

param appName = 'text-understanding'
param azureAiEndpoint = readEnvironmentVariable('AZURE_AI_ENDPOINT', '')
param aiResourceId = readEnvironmentVariable('AZURE_AI_RESOURCE_ID', '')
param imageTag = readEnvironmentVariable('IMAGE_TAG', 'latest')
