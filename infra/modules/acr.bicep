@description('Azure region for the Container Registry')
param location string

@description('Unique name for the Container Registry (3-50 alphanumeric characters)')
param name string

resource acr 'Microsoft.ContainerRegistry/registries@2023-07-01' = {
  name: name
  location: location
  sku: {
    name: 'Basic'
  }
  properties: {
    adminUserEnabled: false
  }
}

@description('The login server URL of the Container Registry')
output loginServer string = acr.properties.loginServer

@description('The resource ID of the Container Registry')
output id string = acr.id

@description('The name of the Container Registry')
output name string = acr.name
