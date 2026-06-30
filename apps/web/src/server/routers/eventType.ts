import { router, publicProcedure, protectedProcedure } from "../trpc"
import { z } from "zod"

export const eventTypeRouter = router({
  list: publicProcedure.query(async () => {
    return [
      {
        id: "15m-slot",
        title: "15 Min Meeting",
        slug: "15m",
        duration: 15,
        price: null
      },
      {
        id: "30m-slot",
        title: "30 Min Consultation",
        slug: "30m",
        duration: 30,
        price: "50.00"
      }
    ]
  }),
  create: protectedProcedure
    .input(z.object({
      title: z.string(),
      slug: z.string(),
      duration: z.number().int().positive(),
      price: z.string().optional()
    }))
    .mutation(async ({ input }) => {
      return {
        id: "new-eventtype-uuid",
        ...input
      }
    })
})
