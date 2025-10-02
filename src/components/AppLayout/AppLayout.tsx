'use client'

import '@fontsource/ibm-plex-mono' // Import if using code textStyles.
import 'inter-ui/inter.css' // Strongly recommended if using OGP design system, as design uses this font.

import { Skeleton, Stack } from '@chakra-ui/react'
import { ThemeProvider } from '@opengovsg/design-system-react'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { ErrorBoundary } from 'react-error-boundary'

// eslint-disable-next-line @typescript-eslint/no-restricted-imports
import { env } from '~/env.mjs'
import { AuthProvider } from '~/features/auth'
import { theme } from '~/theme'
import { EnvProvider, TrpcProvider } from './AppProviders'
import { DefaultFallback } from './ErrorBoundary'
import { Suspense } from './Suspense'
import { VersionWrapper } from './VersionWrapper'

export const AppLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <main>
      <EnvProvider env={env}>
        <TrpcProvider>
          <AuthProvider>
            <ThemeProvider theme={theme}>
              <ErrorBoundary FallbackComponent={DefaultFallback}>
                <Suspense fallback={<Skeleton width="100vw" height="100vh" />}>
                  <Stack spacing={0} minH="$100vh">
                    <VersionWrapper />
                    {children}
                    {['test', 'development'].includes(process.env.NODE_ENV) && (
                      <ReactQueryDevtools initialIsOpen={false} />
                    )}
                  </Stack>
                </Suspense>
              </ErrorBoundary>
            </ThemeProvider>
          </AuthProvider>
        </TrpcProvider>
      </EnvProvider>
    </main>
  )
}
