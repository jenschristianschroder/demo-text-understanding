@description('Azure region for the Managed Identity')
param location string

@description('Name for the User-Assigned Managed Identity')
param name string

@description('Resource ID of the existing Azure AI Language resource')
param aiResourceId string

@description('Resource ID of the Azure Container Registry (for AcrPull role)')
param acrId string

resource identity 'Microsoft.ManagedIdentity/userAssignedIdentities@2023-01-31' = {
  name: name
  location: location
}

// Cognitive Services User role — allows calling Azure AI Language APIs
var cognitiveServicesUserRoleId = 'a97b65f3-24c7-4388-baec-2e87135dc908'

resource aiResource 'Microsoft.CognitiveServices/accounts@2023-05-01' existing = {
  name: last(split(aiResourceId, '/'))
}

resource cognitiveServicesRoleAssignment 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  name: guid(aiResourceId, identity.id, cognitiveServicesUserRoleId)
  scope: aiResource
  properties: {
    principalId: identity.properties.principalId
    principalType: 'ServicePrincipal'
    roleDefinitionId: subscriptionResourceId('Microsoft.Authorization/roleDefinitions', cognitiveServicesUserRoleId)
  }
}

// AcrPull role — allows pulling images from the Container Registry
var acrPullRoleId = '7f951dda-4ed3-4680-a7ca-43fe172d538d'

resource acrResource 'Microsoft.ContainerRegistry/registries@2023-07-01' existing = {
  name: last(split(acrId, '/'))
}

resource acrPullRoleAssignment 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  name: guid(acrId, identity.id, acrPullRoleId)
  scope: acrResource
  properties: {
    principalId: identity.properties.principalId
    principalType: 'ServicePrincipal'
    roleDefinitionId: subscriptionResourceId('Microsoft.Authorization/roleDefinitions', acrPullRoleId)
  }
}

@description('The resource ID of the User-Assigned Managed Identity')
output id string = identity.id

@description('The client ID of the User-Assigned Managed Identity')
output clientId string = identity.properties.clientId

@description('The principal ID of the User-Assigned Managed Identity')
output principalId string = identity.properties.principalId
