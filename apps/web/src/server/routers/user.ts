import { router, publicProcedure, protectedProcedure } from "../trpc"
import { z } from "zod"

export const userRouter = router({
  me: protectedProcedure.query(({ ctx }) => {
    return ctx.session.user
  }),
  publicProfile: publicProcedure
    .input(z.object({ username: z.string() }))
    .query(async ({ input }) => {
      return {
        name: input.username,
        email: `${input.username}@chronoflow.com`
      }
    })
})
