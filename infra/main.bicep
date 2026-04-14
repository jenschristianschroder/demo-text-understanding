targetScope = 'resourceGroup'

// ─── Parameters ──────────────────────────────────────────────────────────────

@description('Azure region for all resources (defaults to resource group location)')
param location string = resourceGroup().location

@description('Base name used to derive resource names')
param appName string = 'text-understanding'

@description('Azure AI Language endpoint URL')
param azureAiEndpoint string

@description('Resource ID of the existing Azure AI Language (Cognitive Services) resource')
param aiResourceId string

@description('Container image tag (typically the git SHA)')
param imageTag string

// ─── Derived names ───────────────────────────────────────────────────────────

var acrName = replace('${appName}acr', '-', '')
var envName = '${appName}-env'
var identityName = '${appName}-identity'
var apiAppName = '${appName}-api'
var spaAppName = '${appName}-spa'

// ─── Modules ─────────────────────────────────────────────────────────────────

module acr 'modules/acr.bicep' = {
  name: 'acr'
  params: {
    location: location
    name: acrName
  }
}

module environment 'modules/aca-environment.bicep' = {
  name: 'aca-environment'
  params: {
    location: location
    name: envName
  }
}

module identity 'modules/identity.bicep' = {
  name: 'identity'
  params: {
    location: location
    name: identityName
    aiResourceId: aiResourceId
    acrId: acr.outputs.id
  }
}

module apiApp 'modules/aca-api.bicep' = {
  name: 'aca-api'
  params: {
    location: location
    name: apiAppName
    environmentId: environment.outputs.id
    containerImage: '${acr.outputs.loginServer}/${apiAppName}:${imageTag}'
    identityId: identity.outputs.id
    identityClientId: identity.outputs.clientId
    azureAiEndpoint: azureAiEndpoint
    acrLoginServer: acr.outputs.loginServer
  }
}

module spaApp 'modules/aca-spa.bicep' = {
  name: 'aca-spa'
  params: {
    location: location
    name: spaAppName
    environmentId: environment.outputs.id
    containerImage: '${acr.outputs.loginServer}/${spaAppName}:${imageTag}'
    apiBackendUrl: 'https://${apiApp.outputs.fqdn}'
    acrLoginServer: acr.outputs.loginServer
    identityId: identity.outputs.id
  }
}

// ─── Outputs ─────────────────────────────────────────────────────────────────

@description('Public URL of the SPA')
output spaUrl string = 'https://${spaApp.outputs.fqdn}'

@description('ACR login server')
output acrLoginServer string = acr.outputs.loginServer
