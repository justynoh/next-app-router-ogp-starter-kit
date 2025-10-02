import { type Metadata } from 'next'

import { AppLayout } from '~/components/AppLayout'
// eslint-disable-next-line @typescript-eslint/no-restricted-imports
import { env } from '~/env.mjs'

export const metadata: Metadata = {
  title: env.NEXT_PUBLIC_APP_NAME,
  icons: '/favicon.ico',
}

const RootLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <html lang="en">
      <body>
        <AppLayout>{children}</AppLayout>
      </body>
    </html>
  )
}

export default RootLayout
