import { router } from '../trpc'
import { userRouter } from './user'
import { bookingRouter } from './booking'
import { eventTypeRouter } from './eventType'
import { aiRouter } from './ai'

export const appRouter = router({
  user: userRouter,
  booking: bookingRouter,
  eventType: eventTypeRouter,
  ai: aiRouter
})

export type AppRouter = typeof appRouter
