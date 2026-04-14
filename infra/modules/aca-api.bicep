@description('Azure region for the Container App')
param location string

@description('Name for the API Container App')
param name string

@description('Resource ID of the Container Apps Environment')
param environmentId string

@description('Full container image reference (e.g. myacr.azurecr.io/api:tag)')
param containerImage string

@description('Resource ID of the User-Assigned Managed Identity')
param identityId string

@description('Client ID of the User-Assigned Managed Identity')
param identityClientId string

@description('Azure AI Language endpoint URL')
param azureAiEndpoint string

@description('ACR login server (e.g. myacr.azurecr.io)')
param acrLoginServer string

resource apiApp 'Microsoft.App/containerApps@2024-03-01' = {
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
        external: false
        targetPort: 3001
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
          name: 'api'
          image: containerImage
          resources: {
            cpu: json('0.25')
            memory: '0.5Gi'
          }
          env: [
            {
              name: 'PORT'
              value: '3001'
            }
            {
              name: 'AZURE_AI_ENDPOINT'
              value: azureAiEndpoint
            }
            {
              name: 'AZURE_CLIENT_ID'
              value: identityClientId
            }
            {
              name: 'CORS_ORIGIN'
              value: '*'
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

@description('The FQDN of the API Container App')
output fqdn string = apiApp.properties.configuration.ingress.fqdn
