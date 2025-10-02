import { a, defineData, type ClientSchema } from '@aws-amplify/backend'

const schema = a
  .schema({
    VerificationToken: a
      .model({
        email: a.id(),
        token: a.string().required(),
        attempts: a.integer().default(0).required(),
        expires: a.datetime().required(),
      })
      .identifier(['email']),
    User: a
      .model({
        email: a.string().required(),
        name: a.string(),
        image: a.string(),
      })
      .identifier(['email']),
  })
  .authorization((allow) => [allow.publicApiKey()])

export type Schema = ClientSchema<typeof schema>

export const data = defineData({
  schema,
})
