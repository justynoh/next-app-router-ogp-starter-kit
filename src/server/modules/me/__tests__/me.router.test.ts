import {
  applyAuthedSession,
  createMockRequest,
  type applySession,
} from '~tests/integration/helpers/iron-session'

import { createCallerFactory } from '~/server/trpc'
import { type Schema } from '../../../../../amplify/data/resource'
import { clearTestData } from '../../../../../tests/integration/__mocks__/amplify'
import { meRouter } from '../me.router'
import { type DefaultMeSelect } from '../me.select'

const createCaller = createCallerFactory(meRouter)

const TEST_USER: Schema['User']['type'] = {
  email: 'test@example.com',
  name: 'Test User',
  image: null,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
}

const EXPECTED_TRANSFORMED_USER: DefaultMeSelect = {
  email: 'test@example.com',
  name: 'Test User',
  image: null,
}

describe('auth.email', async () => {
  let caller: Awaited<ReturnType<typeof createCaller>>
  let session: ReturnType<typeof applySession>

  beforeEach(async () => {
    clearTestData()
    session = await applyAuthedSession(TEST_USER)
    const ctx = await createMockRequest(session)
    caller = createCaller(ctx)
  })

  describe('get', async () => {
    it('should return the user', async () => {
      // Act
      const result = await caller.get()

      // Assert
      expect(result).toEqual(EXPECTED_TRANSFORMED_USER)
    })
  })
})
