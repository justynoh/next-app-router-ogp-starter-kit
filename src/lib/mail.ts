import { env } from '~/env.mjs'

type SendMailParams = {
  recipient: string
  body: string
  subject: string
}

export const sendMail = async (params: SendMailParams): Promise<void> => {
  if (env.POSTMAN_API_KEY) {
    const response = await fetch(
      'https://api.postman.gov.sg/v1/transactional/email/send',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.POSTMAN_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(params),
      },
    )

    if (!response.ok) {
      throw new Error(
        `HTTP error! status: ${response.status} ${response.statusText}`,
      )
    }

    return
  }

  console.warn('POSTMAN_API_KEY missing. Logging the following mail: ', params)
  return
}
