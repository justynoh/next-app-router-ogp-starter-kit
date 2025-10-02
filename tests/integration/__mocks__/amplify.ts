import { vi } from 'vitest'

import { type Schema } from '../../../amplify/data/resource'

// In-memory store for test data
const testData = {
  users: new Map<string, Schema['User']['type']>(),
  verificationTokens: new Map<string, Schema['VerificationToken']['type']>(),
}

// Mock Amplify client for testing
const mockAmplifyClient = {
  models: {
    User: {
      async get({ email }: { email: string }) {
        const user = testData.users.get(email)
        return { data: user || null }
      },
      async create(
        userData: Omit<
          Schema['User']['type'],
          'id' | 'createdAt' | 'updatedAt'
        >,
      ) {
        const user: Schema['User']['type'] = {
          email: userData.email,
          name: userData.name,
          image: userData.image,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }
        testData.users.set(user.email, user)
        return { data: user }
      },
      async update(userData: {
        email: string
        name?: string | null
        image?: string | null
      }) {
        const existingUser = testData.users.get(userData.email)
        if (!existingUser) {
          return { data: null }
        }
        const updatedUser: Schema['User']['type'] = {
          ...existingUser,
          name: userData.name !== undefined ? userData.name : existingUser.name,
          image:
            userData.image !== undefined ? userData.image : existingUser.image,
          updatedAt: new Date().toISOString(),
        }
        testData.users.set(userData.email, updatedUser)
        return { data: updatedUser }
      },
      async list() {
        return { data: Array.from(testData.users.values()) }
      },
      async delete({ email }: { email: string }) {
        const user = testData.users.get(email)
        testData.users.delete(email)
        return { data: user || null }
      },
    },
    VerificationToken: {
      async get({ email }: { email: string }) {
        const token = testData.verificationTokens.get(email)
        return { data: token || null }
      },
      async create(
        tokenData: Omit<
          Schema['VerificationToken']['type'],
          'createdAt' | 'updatedAt'
        >,
      ) {
        const token: Schema['VerificationToken']['type'] = {
          ...tokenData,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }
        testData.verificationTokens.set(token.email!, token)
        return { data: token }
      },
      async update(
        tokenData: Partial<Schema['VerificationToken']['type']> & {
          email: string
        },
      ) {
        const existingToken = testData.verificationTokens.get(tokenData.email)
        if (!existingToken) {
          return { data: null }
        }
        const updatedToken: Schema['VerificationToken']['type'] = {
          ...existingToken,
          ...tokenData,
          updatedAt: new Date().toISOString(),
        }
        testData.verificationTokens.set(tokenData.email, updatedToken)
        return { data: updatedToken }
      },
      async list() {
        return { data: Array.from(testData.verificationTokens.values()) }
      },
      async delete({ email }: { email: string }) {
        const token = testData.verificationTokens.get(email)
        testData.verificationTokens.delete(email)
        return { data: token || null }
      },
    },
  },
}

// Clear test data before each test
export const clearTestData = () => {
  testData.users.clear()
  testData.verificationTokens.clear()
}

// Mock the amplify client module
vi.mock('~/server/amplify', () => ({
  amplifyClient: mockAmplifyClient,
}))

// Export for use in test setup
export { mockAmplifyClient }
