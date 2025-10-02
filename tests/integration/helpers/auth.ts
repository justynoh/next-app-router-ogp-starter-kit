import { amplifyClient } from '~/server/amplify'
import { type Schema } from '../../../amplify/data/resource'

export const auth = async (user: Schema['User']['type']) => {
  // Try to get existing user first (id is the email in Amplify schema)
  const { data: existingUser } = await amplifyClient.models.User.get({
    email: user.email,
  })

  if (existingUser) {
    // Update existing user if needed
    const { data: updatedUser } = await amplifyClient.models.User.update({
      email: user.email,
      name: user.name,
      image: user.image,
    })
    return updatedUser!
  }

  // Create new user
  const { data: newUser } = await amplifyClient.models.User.create({
    email: user.email,
    name: user.name,
    image: user.image,
  })
  return newUser!
}
