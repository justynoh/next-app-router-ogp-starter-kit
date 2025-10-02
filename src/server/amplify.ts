/**
 * Instantiates a single instance of Amplify Client and configures it.
 * Similar to how Prisma client is set up.
 */
import { Amplify } from 'aws-amplify'
import { generateClient } from 'aws-amplify/data'

import { type Schema } from '../../amplify/data/resource'

let amplifyClientUntyped

try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const outputs = require('../../amplify_outputs.json')

  console.log('[Amplify] Configuring client with outputs:', {
    hasApiKey: !!outputs.data?.api_key,
    hasGraphQLEndpoint: !!outputs.data?.url,
    authType: outputs.data?.default_authorization_type,
  })

  Amplify.configure(outputs, { ssr: true })

  // Create the typed client instance with API Key authentication
  // This is required when using allow.publicApiKey() in your schema
  amplifyClientUntyped = generateClient<Schema>({
    authMode: 'apiKey',
  })

  console.log('[Amplify] Client created successfully with authMode: apiKey')
} catch (error) {
  console.error('[Amplify] Failed to configure Amplify client:', error)
  console.warn(
    '⚠️  Amplify configuration not found. Run "npx ampx sandbox" or "npx ampx deploy" to generate amplify_outputs.json',
  )
  throw Error('Amplify client not configured')
}

export const amplifyClient = amplifyClientUntyped

export type AmplifyClient = typeof amplifyClient
