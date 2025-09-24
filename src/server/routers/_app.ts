import { router } from '../trpc'
import { authRouter } from './auth'
import { hackathonsRouter } from './hackathons'

export const appRouter = router({
  auth: authRouter,
  hackathons: hackathonsRouter,
})

export type AppRouter = typeof appRouter