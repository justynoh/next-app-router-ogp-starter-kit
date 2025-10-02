'use client'

import { useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { FormControl, Stack } from '@chakra-ui/react'
import {
  Button,
  FormErrorMessage,
  FormLabel,
  Input,
} from '@opengovsg/design-system-react'

import { trpc } from '~/features/trpc'
import { useZodForm } from '~/lib/form'
import { emailSignInSchema } from '~/schemas/auth'
import { type VfnStepData } from '../SignInContext'

interface EmailInputProps {
  onSuccess: (props: VfnStepData) => void
}

export const EmailInput: React.FC<EmailInputProps> = ({ onSuccess }) => {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useZodForm({
    schema: emailSignInSchema,
  })

  const query = useSearchParams()

  const loginMutation = trpc.auth.login.useMutation({
    onSuccess,
    onError: (error) => setError('email', { message: error.message }),
  })

  useEffect(() => {
    const error = query?.get('error')
    if (error) {
      setError('email', { message: error })
    }
  }, [query, setError])

  const handleSignIn = handleSubmit(({ email }) => {
    return loginMutation.mutate({ email })
  })

  return (
    <form onSubmit={handleSignIn} noValidate>
      <Stack spacing="1rem">
        <FormControl
          id="email"
          isRequired
          isInvalid={!!errors.email}
          isReadOnly={loginMutation.isLoading}
        >
          <FormLabel>
            Log in with a .gov.sg or whitelisted email address
          </FormLabel>
          <Input
            placeholder="e.g. jane@open.gov.sg"
            autoFocus
            {...register('email')}
          />
          <FormErrorMessage>{errors.email?.message}</FormErrorMessage>
        </FormControl>
        <Button
          size="xs"
          height="2.75rem"
          type="submit"
          isLoading={loginMutation.isLoading}
        >
          Get OTP
        </Button>
      </Stack>
    </form>
  )
}
