/**
 * This file contains tRPC's HTTP response handler
 */
import { fetchRequestHandler } from '@trpc/server/adapters/fetch'

import { createContext } from '~/server/context'
import { appRouter } from '~/server/modules/app'

const handler = (req: Request) =>
  fetchRequestHandler({
    endpoint: '/api',
    req,
    router: appRouter,
    createContext: () => createContext({ req, res: new Response() }),
    /**
     * @link https://trpc.io/docs/error-handling
     */
    onError: ({ error, ctx }) => {
      if (error.code === 'UNAUTHORIZED') {
        ctx?.session?.destroy()
      }
    },
    batching: {
      /**
       * Disable query batching for better logging (and since we mostly self-host the app without Serverless)
       */
      enabled: false,
    },
  })
export { handler as GET, handler as POST }
