@description('Azure region for the Managed Identity')
param location string

@description('Name for the User-Assigned Managed Identity')
param name string

@description('Resource ID of the existing Azure AI Language resource')
param aiResourceId string

resource identity 'Microsoft.ManagedIdentity/userAssignedIdentities@2023-01-31' = {
  name: name
  location: location
}

// Cognitive Services User role — allows calling Azure AI Language APIs
var cognitiveServicesUserRoleId = 'a97b65f3-24c7-4388-baec-2e87135dc908'

resource roleAssignment 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  name: guid(aiResourceId, identity.id, cognitiveServicesUserRoleId)
  scope: aiResource
  properties: {
    principalId: identity.properties.principalId
    principalType: 'ServicePrincipal'
    roleDefinitionId: subscriptionResourceId('Microsoft.Authorization/roleDefinitions', cognitiveServicesUserRoleId)
  }
}

resource aiResource 'Microsoft.CognitiveServices/accounts@2023-05-01' existing = {
  name: last(split(aiResourceId, '/'))
}

@description('The resource ID of the User-Assigned Managed Identity')
output id string = identity.id

@description('The client ID of the User-Assigned Managed Identity')
output clientId string = identity.properties.clientId

@description('The principal ID of the User-Assigned Managed Identity')
output principalId string = identity.properties.principalId
