import { type AmplifyClient } from '~/server/amplify'
import { VerificationError } from './auth.error'
import { compareHash } from './auth.util'

export const verifyToken = async (
  amplifyClient: AmplifyClient,
  {
    token,
    email,
  }: {
    token: string
    email: string
  },
) => {
  try {
    const { data: originalToken } =
      await amplifyClient.models.VerificationToken.get({
        email,
      })

    if (!originalToken) {
      throw new VerificationError('Invalid login email')
    }

    const { data: verificationToken, errors: verificationTokenErrors } =
      await amplifyClient.models.VerificationToken.update({
        email,
        attempts: (originalToken.attempts || 0) + 1,
      })

    if (!verificationToken || verificationTokenErrors) {
      console.error(
        '[Auth] Failed to update verification token:',
        verificationTokenErrors,
      )
      throw new VerificationError('Failed to update verification token')
    }

    if ((verificationToken.attempts || 0) > 5) {
      throw new VerificationError('Too many attempts')
    }

    if (
      (verificationToken.expires &&
        new Date(verificationToken.expires).valueOf() < Date.now()) ||
      !compareHash(token, email, verificationToken.token)
    ) {
      throw new VerificationError('Token is invalid or has expired')
    }

    await amplifyClient.models.VerificationToken.delete({
      email,
    })

    return
  } catch (error) {
    if (error instanceof VerificationError) {
      throw error
    }
    throw new VerificationError('Verification failed')
  }
}
