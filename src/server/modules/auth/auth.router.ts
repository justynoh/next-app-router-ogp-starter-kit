import { error } from 'console'
import { TZDate } from '@date-fns/tz'
import { TRPCError } from '@trpc/server'
import { format } from 'date-fns/format'

import { getBaseUrl } from '~/utils/getBaseUrl'
import { env } from '~/env.mjs'
import { sendMail } from '~/lib/mail'
import { emailSignInSchema, emailVerifyOtpSchema } from '~/schemas/auth'
import { amplifyClient } from '~/server/amplify'
import { publicProcedure, router } from '~/server/trpc'
import { VerificationError } from './auth.error'
import { verifyToken } from './auth.service'
import { createTokenHash, createVfnPrefix, createVfnToken } from './auth.util'

export const authRouter = router({
  // Generate OTP.
  login: publicProcedure
    .input(emailSignInSchema)
    .mutation(async ({ input: { email } }) => {
      // TODO: instead of storing expires, store issuedAt to calculate when the next otp can be re-issued
      // TODO: rate limit this endpoint also
      const expires = new TZDate(
        Date.now() + env.OTP_EXPIRY * 1000,
        'Asia/Singapore',
      )
      const token = createVfnToken()
      const otpPrefix = createVfnPrefix()
      const hashedToken = createTokenHash(token, email)

      const url = new URL(getBaseUrl())

      const { data: doesTokenExist } =
        await amplifyClient.models.VerificationToken.get({
          email,
        })

      if (doesTokenExist) {
        const { errors: updateErrors } =
          await amplifyClient.models.VerificationToken.update({
            email,
            token: hashedToken,
            expires: expires.toISOString(),
            attempts: 0,
          })
        if (updateErrors) {
          console.error(
            '[Auth] Failed to update VerificationToken:',
            updateErrors,
          )
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to generate OTP',
          })
        }
      } else {
        const { errors: createErrors } =
          await amplifyClient.models.VerificationToken.create({
            email,
            token: hashedToken,
            expires: expires.toISOString(),
            attempts: 0,
          })
        if (createErrors) {
          console.error(
            '[Auth] Failed to create VerificationToken:',
            createErrors,
          )
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to generate OTP',
          })
        }
      }

      await sendMail({
        subject: `Sign in to ${env.NEXT_PUBLIC_APP_NAME}`,
        body: `Your OTP is ${otpPrefix}-<b>${token}</b>. It will expire on ${format(
          expires,
          'dd MMM yyyy, h:mmaaa',
        )}.
      Please use this to login to your account.
      <p>If your OTP does not work, please request for a new one.</p>`,
        recipient: email,
      })

      return { email, otpPrefix }
    }),

  verifyOtp: publicProcedure
    .input(emailVerifyOtpSchema)
    .mutation(async ({ ctx, input: { email, token } }) => {
      try {
        await verifyToken(amplifyClient, { token, email })
      } catch (e) {
        if (e instanceof VerificationError) {
          throw new TRPCError({
            code: 'BAD_REQUEST',
            message: e.message,
            cause: e,
          })
        }
        throw e
      }

      const emailName = email.split('@')[0] ?? 'unknown'

      const getUserResult = await amplifyClient.models.User.get({
        email,
      })

      let user = getUserResult.data

      if (!user) {
        const { data: createUserResult, errors: createUserErrors } =
          await amplifyClient.models.User.create({
            email,
            name: emailName,
          })

        if (!createUserResult || createUserErrors) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Error creating user',
          })
        }

        user = createUserResult
      }

      ctx.session.userId = user.email
      await ctx.session.save()
      return user
    }),

  logout: publicProcedure.mutation(async ({ ctx }) => {
    ctx.session.destroy()
    return { isLoggedIn: false }
  }),
})
