@description('Azure region for the Container App')
param location string

@description('Name for the SPA Container App')
param name string

@description('Resource ID of the Container Apps Environment')
param environmentId string

@description('Full container image reference (e.g. myacr.azurecr.io/spa:tag)')
param containerImage string

@description('Backend API URL (internal FQDN of the API Container App)')
param apiBackendUrl string

@description('ACR login server (e.g. myacr.azurecr.io)')
param acrLoginServer string

@description('Resource ID of the User-Assigned Managed Identity for ACR pull')
param identityId string

resource spaApp 'Microsoft.App/containerApps@2024-03-01' = {
  name: name
  location: location
  identity: {
    type: 'UserAssigned'
    userAssignedIdentities: {
      '${identityId}': {}
    }
  }
  properties: {
    managedEnvironmentId: environmentId
    configuration: {
      ingress: {
        external: true
        targetPort: 80
        transport: 'http'
      }
      registries: [
        {
          server: acrLoginServer
          identity: identityId
        }
      ]
    }
    template: {
      containers: [
        {
          name: 'spa'
          image: containerImage
          resources: {
            cpu: json('0.25')
            memory: '0.5Gi'
          }
          env: [
            {
              name: 'API_BACKEND_URL'
              value: apiBackendUrl
            }
          ]
        }
      ]
      scale: {
        minReplicas: 1
        maxReplicas: 3
      }
    }
  }
}

@description('The FQDN of the SPA Container App')
output fqdn string = spaApp.properties.configuration.ingress.fqdn
